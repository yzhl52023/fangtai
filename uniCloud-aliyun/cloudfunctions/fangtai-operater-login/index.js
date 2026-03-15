'use strict';

const crypto = require('crypto');
const db = uniCloud.database();
const dbCmd = db.command;

// 密码加密函数
function encryptPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// 系统管理员联系电话
const ADMIN_CONTACT_PHONE = '13318972585';

// 验证酒店使用期限
// 返回: { status: 'ok' | 'expired' | 'expiring' | 'not_set', remaining_days: number, message: string }
function validateHotelExpireDate(hotel) {
    // 获取酒店名称，用于提示信息（中文注释）
    const hotelName = hotel && hotel.name ? `【${hotel.name}】` : '';
    
    if (!hotel) {
        return {
            status: 'not_set',
            remaining_days: 0,
            message: `该酒店账号未设置使用期限，请联系系统管理员：${ADMIN_CONTACT_PHONE} 进行充值续费，延长使用期。`
        };
    }

    const expireDateStr = hotel.expire_date_str;
    
    // 未设置期限
    if (!expireDateStr || expireDateStr.trim() === '') {
        return {
            status: 'not_set',
            remaining_days: 0,
            message: `${hotelName}酒店账号未设置使用期限，请联系系统管理员：${ADMIN_CONTACT_PHONE} 进行充值续费，延长使用期。`
        };
    }

    // 解析期限日期（格式：yyyy-MM-dd）
    const expireDate = new Date(expireDateStr + ' 23:59:59');
    if (isNaN(expireDate.getTime())) {
        return {
            status: 'not_set',
            remaining_days: 0,
            message: `${hotelName}酒店账号使用期限格式错误，请联系系统管理员：${ADMIN_CONTACT_PHONE} 进行处理。`
        };
    }

    // 计算剩余天数（北京时间）
    const now = new Date();
    const timeDiff = expireDate.getTime() - now.getTime();
    const remainingDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    // 已过期（包含今天到期的情况，剩余0天也算过期，中文注释）
    if (remainingDays <= 0) {
        return {
            status: 'expired',
            remaining_days: remainingDays,
            message: `${hotelName}酒店账号已过使用期限，请联系系统管理员：${ADMIN_CONTACT_PHONE} 进行充值续费，延长使用期。`
        };
    }

    // 即将过期（≤60天）
    if (remainingDays <= 60) {
        return {
            status: 'expiring',
            remaining_days: remainingDays,
            message: `${hotelName}酒店账号使用期限即将到期（剩余${remainingDays}天），请联系系统管理员：${ADMIN_CONTACT_PHONE} 进行充值续费，延长使用期。`
        };
    }

    // 正常
    return {
        status: 'ok',
        remaining_days: remainingDays,
        message: ''
    };
}

exports.main = async (event, context) => {
    const { action = 'login', account, password, operater_id, group_id, account_type } = event;

    // 根据action执行不同操作
    switch (action) {
        case 'login':
            return await handleLogin(account, password);
        case 'updateLoginTime':
            return await updateLoginTime(operater_id);
        case 'validateToken':
            return await validateToken(event.token);
        case 'updateLastChanelHotel':
            return await updateLastChanelHotel(account_type, operater_id, group_id, event.hotel_id);
        case 'validateHotelExpire':
            return await validateHotelExpire(event.hotel_id);
        case 'getOperaterInfo':
            return await getOperaterInfo(operater_id);
        default:
            return {
                code: -1,
                message: '未知的操作类型'
            };
    }
};

// 获取操作员信息（用于设置页面显示最后登录时间等）
async function getOperaterInfo(operater_id) {
    if (!operater_id) {
        return {
            code: -1,
            message: '操作员ID不能为空'
        };
    }
    
    try {
        const operaterRes = await db.collection('hotel_operater')
            .where({ operater_id: operater_id })
            .field({ name: true, last_login_time: true, account: true })
            .get();
        
        if (operaterRes.data && operaterRes.data.length > 0) {
            return {
                code: 0,
                data: operaterRes.data[0]
            };
        }
        
        return {
            code: -1,
            message: '未找到操作员信息'
        };
    } catch (e) {
        console.error('获取操作员信息失败:', e);
        return {
            code: -1,
            message: '获取操作员信息失败'
        };
    }
}

// 验证酒店使用期限（供切换酒店时调用）
async function validateHotelExpire(hotel_id) {
    if (!hotel_id) {
        return {
            code: -1,
            message: '酒店ID不能为空'
        };
    }

    try {
        const hotelRes = await db.collection('hotel')
            .where({ hotel_id: hotel_id })
            .get();

        if (hotelRes.data.length === 0) {
            return {
                code: -1,
                message: '酒店不存在'
            };
        }

        const hotel = hotelRes.data[0];
        const expireResult = validateHotelExpireDate(hotel);

        return {
            code: 0,
            expire_status: expireResult.status,
            remaining_days: expireResult.remaining_days,
            message: expireResult.message,
            can_access: expireResult.status === 'ok' || expireResult.status === 'expiring'
        };
    } catch (e) {
        console.error('验证酒店期限失败:', e);
        return {
            code: -1,
            message: '验证失败: ' + e.message
        };
    }
}

// 处理登录（支持集团管理员和操作员登录）
async function handleLogin(account, password) {
    if (!account || !password) {
        return {
            code: -1,
            message: '账号和密码不能为空'
        };
    }

    try {
        // 加密密码
        const encryptedPassword = encryptPassword(password);

        // 1. 先检查是否是集团管理员
        // 兼容明文/密文存储：先按账号与状态查出，再自行比对并在需要时迁移为密文（中文注释）
        const groupQuery = await db.collection('hotel_group')
            .where({
                admin_account: account,
                status: '在用'
            })
            .get();

        if (groupQuery.data && groupQuery.data.length > 0) {
            const group = groupQuery.data[0];
            const stored = String(group.admin_password || '');
            const isSha256 = /^[a-f0-9]{64}$/i.test(stored);
            const match = isSha256 ? (stored === encryptedPassword) : (stored === password);
            if (match) {
                // 如果数据库中存的是明文，登录成功后升级为密文（中文注释）
                if (!isSha256) {
                    try {
                        await db.collection('hotel_group').doc(group._id).update({ admin_password: encryptedPassword });
                    } catch (migrateErr) { }
                }
                const token = Date.now() + '_group_' + group.group_id;

                // 获取集团下的所有酒店
                const hotelsRes = await db.collection('hotel')
                    .where({
                        group_id: group.group_id,
                        status: '在用'
                    })
                    .get();

                if (hotelsRes.data.length === 0) {
                    return {
                        code: -1,
                        message: '该集团下没有可用的酒店'
                    };
                }

                // 集团管理员登录：智能选择有效酒店（中文注释）
                // 1. 先检查所有酒店的期限状态
                const hotelExpireInfos = hotelsRes.data.map(hotel => ({
                    hotel: hotel,
                    expireInfo: validateHotelExpireDate(hotel)
                }));

                // 2. 筛选出有效的酒店（ok 或 expiring 状态）
                const validHotels = hotelExpireInfos.filter(item => 
                    item.expireInfo.status === 'ok' || item.expireInfo.status === 'expiring'
                );

                // 3. 筛选出无效的酒店（expired 或 not_set 状态）
                const invalidHotels = hotelExpireInfos.filter(item => 
                    item.expireInfo.status === 'expired' || item.expireInfo.status === 'not_set'
                );

                // 4. 如果所有酒店都无效，返回错误并列出过期酒店
                if (validHotels.length === 0) {
                    const expiredHotelNames = invalidHotels.map(item => item.hotel.name).join('、');
                    return {
                        code: -2,
                        message: `以下酒店账号已过期或未设置使用期限：${expiredHotelNames}。请联系系统管理员续费后使用，手机微信同号：${ADMIN_CONTACT_PHONE}`,
                        expire_status: 'all_expired',
                        expired_hotels: invalidHotels.map(item => ({
                            hotel_id: item.hotel.hotel_id,
                            name: item.hotel.name,
                            status: item.expireInfo.status,
                            expire_date_str: item.hotel.expire_date_str || '未设置'
                        }))
                    };
                }

                // 5. 选择默认酒店：优先选择 last_chanel_hotel_id（如果有效），否则选择第一个有效酒店
                let defaultHotel = validHotels[0].hotel;
                let expireInfo = validHotels[0].expireInfo;

                if (group.last_chanel_hotel_id) {
                    const lastHotelInfo = validHotels.find(item => item.hotel.hotel_id === group.last_chanel_hotel_id);
                    if (lastHotelInfo) {
                        defaultHotel = lastHotelInfo.hotel;
                        expireInfo = lastHotelInfo.expireInfo;
                    }
                }

                // 记录登录日志
                await logOperaterAction('GROUP_ADMIN_' + group.group_id, '登录系统', {
                    remark: `集团管理员 ${account} 登录系统，当前酒店：${defaultHotel.name}`
                }, defaultHotel.hotel_id);

                const accountType = 'hotel_group';
                const accountId = group.group_id;
                return {
                    code: 0,
                    message: '集团管理员登录成功',
                    accountType: accountType,
                    accountId: accountId,
                    role: accountType,
                    token: token,
                    group: group,
                    operater: {
                        operater_id: 'GROUP_ADMIN_' + group.group_id,
                        account: group.admin_account,
                        name: group.group_name + ' 管理员',
                        group_id: group.group_id,
                        is_group_admin: true,
                        last_chanel_hotel_id: group.last_chanel_hotel_id
                    },
                    hotels: hotelsRes.data,
                    hotel: defaultHotel,
                    last_chanel_hotel_id: group.last_chanel_hotel_id,
                    permissions: 'all',
                    // 酒店使用期限验证结果（中文注释）
                    expire_status: expireInfo.status,
                    expire_remaining_days: expireInfo.remaining_days,
                    expire_message: expireInfo.message,
                    // 返回无效酒店列表（供前端显示，中文注释）
                    invalid_hotels: invalidHotels.length > 0 ? invalidHotels.map(item => ({
                        hotel_id: item.hotel.hotel_id,
                        name: item.hotel.name,
                        status: item.expireInfo.status,
                        expire_date_str: item.hotel.expire_date_str || '未设置'
                    })) : null
                };
            }
        }

        // 2. 检查是否是操作员
        const operaterRes = await db.collection('hotel_operater')
            .where({
                account: account,
                status: '在用'
            })
            .get();

        if (operaterRes.data.length === 0) {
            return {
                code: -1,
                message: '账号不存在或已被禁用'
            };
        }

        const operater = operaterRes.data[0];

        // 验证密码
        if (operater.password !== encryptedPassword) {
            return {
                code: -1,
                message: '密码错误'
            };
        }

        // 获取操作员名称（优先使用name字段，否则从person表获取）
        let operaterName = operater.name;
        if (!operaterName && operater.person_id) {
            const personRes = await db.collection('person')
                .where({
                    person_id: operater.person_id
                })
                .get();

            if (personRes.data.length > 0) {
                operaterName = personRes.data[0].name;
            }
        }
        if (!operaterName) {
            operaterName = '操作员';
        }

        // 获取操作员可访问的酒店列表
        const hotelPermRes = await db.collection('operater_hotel_permission')
            .where({
                operater_id: operater.operater_id
            })
            .get();

        const hotel_ids = hotelPermRes.data.map(item => item.hotel_id);

        if (hotel_ids.length === 0) {
            return {
                code: -1,
                message: '该操作员未分配任何酒店权限，请联系管理员'
            };
        }

        // 获取酒店列表
        const hotelsRes = await db.collection('hotel')
            .where({
                hotel_id: dbCmd.in(hotel_ids),
                status: '在用'
            })
            .get();

        if (hotelsRes.data.length === 0) {
            return {
                code: -1,
                message: '没有可用的酒店'
            };
        }

        // 操作员登录：智能选择有效酒店（中文注释）
        // 1. 先检查所有酒店的期限状态
        const hotelExpireInfos = hotelsRes.data.map(hotel => ({
            hotel: hotel,
            expireInfo: validateHotelExpireDate(hotel)
        }));

        // 2. 筛选出有效的酒店（ok 或 expiring 状态）
        const validHotels = hotelExpireInfos.filter(item => 
            item.expireInfo.status === 'ok' || item.expireInfo.status === 'expiring'
        );

        // 3. 筛选出无效的酒店（expired 或 not_set 状态）
        const invalidHotels = hotelExpireInfos.filter(item => 
            item.expireInfo.status === 'expired' || item.expireInfo.status === 'not_set'
        );

        // 4. 如果所有酒店都无效，返回错误并列出过期酒店
        if (validHotels.length === 0) {
            const expiredHotelNames = invalidHotels.map(item => item.hotel.name).join('、');
            return {
                code: -2,
                message: `以下酒店账号已过期或未设置使用期限：${expiredHotelNames}。请联系系统管理员续费后使用，手机微信同号：${ADMIN_CONTACT_PHONE}`,
                expire_status: 'all_expired',
                expired_hotels: invalidHotels.map(item => ({
                    hotel_id: item.hotel.hotel_id,
                    name: item.hotel.name,
                    status: item.expireInfo.status,
                    expire_date_str: item.hotel.expire_date_str || '未设置'
                }))
            };
        }

        // 5. 选择默认酒店：优先选择 last_chanel_hotel_id（如果有效），否则选择第一个有效酒店
        let defaultHotel = validHotels[0].hotel;
        let expireInfo = validHotels[0].expireInfo;

        if (operater.last_chanel_hotel_id) {
            const lastHotelInfo = validHotels.find(item => item.hotel.hotel_id === operater.last_chanel_hotel_id);
            if (lastHotelInfo) {
                defaultHotel = lastHotelInfo.hotel;
                expireInfo = lastHotelInfo.expireInfo;
            }
        }

        // 获取操作员的功能权限
        const funcPermRes = await db.collection('operater_function_permission')
            .where({
                operater_id: operater.operater_id
            })
            .get();

        const resource_ids = funcPermRes.data.map(item => item.resource_id);

        // 获取详细的权限资源信息
        const resourcesRes = await db.collection('permission_resource')
            .where({
                resource_id: dbCmd.in(resource_ids)
            })
            .get();

        // 生成token
        const token = Date.now() + '_' + operater.operater_id;

        // 更新最后登录时间
        await updateLoginTime(operater.operater_id);

        // 记录登录日志
        await logOperaterAction(operater.operater_id, '登录系统', {
            remark: `操作员 ${account} 登录系统，当前酒店：${defaultHotel.name}`
        }, defaultHotel.hotel_id);

        const accountType = 'hotel_operater';
        const accountId = operater.operater_id;
        // 返回登录信息
        return {
            code: 0,
            message: '登录成功',
            accountType: accountType,
            accountId: accountId,
            role: accountType,
            token: token,
            operater: {
                ...operater,
                name: operaterName,
                is_group_admin: false
            },
            hotels: hotelsRes.data,
            hotel: defaultHotel,
            last_chanel_hotel_id: operater.last_chanel_hotel_id,
            permissions: {
                resource_ids: resource_ids,
                resources: resourcesRes.data
            },
            // 酒店使用期限验证结果（中文注释）
            expire_status: expireInfo.status,
            expire_remaining_days: expireInfo.remaining_days,
            expire_message: expireInfo.message,
            // 返回无效酒店列表（供前端显示，中文注释）
            invalid_hotels: invalidHotels.length > 0 ? invalidHotels.map(item => ({
                hotel_id: item.hotel.hotel_id,
                name: item.hotel.name,
                status: item.expireInfo.status,
                expire_date_str: item.hotel.expire_date_str || '未设置'
            })) : null
        };

    } catch (e) {
        console.error('登录失败:', e);
        return {
            code: -1,
            message: '登录失败: ' + e.message
        };
    }
}

// 记录操作日志
async function logOperaterAction(operater_id, action, detail, hotel_id) {
    try {
        const now = Date.now();
        const formatTimeStr = (timestamp) => {
            const date = new Date(timestamp);
            return date.toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            }).replace(/\//g, '-');
        };

        await db.collection('hotel_operater_logs').add({
            logs_id: 'LOG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            logs_time: now,
            logs_time_str: formatTimeStr(now),
            operater_id: operater_id,
            hotel_id: hotel_id || '',
            action: action,
            detail: detail
        });
    } catch (e) {
        console.error('记录日志失败:', e);
    }
}

// 更新最后登录时间
async function updateLoginTime(operater_id) {
    if (!operater_id) {
        return {
            code: -1,
            message: '操作员ID不能为空'
        };
    }

    try {
        await db.collection('hotel_operater')
            .where({
                operater_id: operater_id
            })
            .update({
                last_login_time: Date.now()
            });

        return {
            code: 0,
            message: '更新成功'
        };

    } catch (e) {
        console.error(e);
        return {
            code: -1,
            message: '更新失败'
        };
    }
}

// token 验证函数
async function validateToken(token) {
    if (!token) {
        return {
            code: 1,
            message: 'token不能为空'
        };
    }

    try {
        // 这里可以添加更复杂的 token 验证逻辑
        // 比如验证 token 的过期时间，签名等
        // 现在为了简单，我们只检查 token 是否存在于数据库中
        const operater = await db.collection('hotel_operater')
            .where({
                token: token
            })
            .get();

        if (operater.data && operater.data.length > 0) {
            return {
                code: 0,
                message: 'token有效'
            };
        } else {
            return {
                code: 1,
                message: 'token无效'
            };
        }
    } catch (e) {
        return {
            code: 1,
            message: '验证失败'
        };
    }
}

// 更新最后选择的酒店（支持 hotel_operater 和 hotel_group 两种账号类型，中文注释）
async function updateLastChanelHotel(account_type, operater_id, group_id, hotel_id) {
    if (!hotel_id) {
        return {
            code: -1,
            message: '酒店ID不能为空'
        };
    }

    try {
        if (account_type === 'hotel_group' && group_id) {
            // 集团管理员账号，更新 hotel_group 表
            await db.collection('hotel_group')
                .where({
                    group_id: group_id
                })
                .update({
                    last_chanel_hotel_id: hotel_id
                });
        } else if (operater_id) {
            // 操作员账号，更新 hotel_operater 表
            await db.collection('hotel_operater')
                .where({
                    operater_id: operater_id
                })
                .update({
                    last_chanel_hotel_id: hotel_id
                });
        } else {
            return {
                code: -1,
                message: '缺少操作员ID或集团ID'
            };
        }

        return {
            code: 0,
            message: '更新成功'
        };

    } catch (e) {
        console.error('更新最后选择酒店失败:', e);
        return {
            code: -1,
            message: '更新失败: ' + e.message
        };
    }
} 