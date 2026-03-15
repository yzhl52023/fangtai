'use strict';

// 统一从本地会话中读取 PMS 账号身份信息
function getPmsAccount() {
    const accountType = uni.getStorageSync('pms_accountType') || '';
    const accountId = uni.getStorageSync('pms_accountId') || '';
    return { accountType, accountId };
}

// 统一计算写入 hotel_operater_logs 时使用的 operater_id
// 规则：
// - 默认使用 accountId；
// - 若 accountType === 'hotel_group' 且有 accountId，则加前缀 'GROUP_ADMIN_'
// - 若没有 accountId，则可传入原始 rawOperaterId 兜底
function getLogOperaterId(rawOperaterId) {
    const { accountType, accountId } = getPmsAccount();
    let operaterId = accountId || rawOperaterId || '';
    if (accountType === 'hotel_group' && operaterId) {
        operaterId = 'GROUP_ADMIN_' + operaterId;
    }
    return operaterId;
}

// 统一为订单云函数（写 fangtai_ord_logs）准备账号身份
// 规则：
// - 若当前登录对象为 hotel_group：
//   account_type = 'hotel_group'
//   account_id  = 'GROUP_ADMIN_' + hotel_group.group_id（即当前 accountId）
// - 若当前登录对象为 hotel_operater：
//   account_type = 'hotel_operater'
//   account_id  = hotel_operater.operater_id（即当前 accountId）
// - 若本地会话缺失账号信息，则退回 rawOperaterId，默认 account_type 为 'hotel_operater'
function getOrderAccountIdentity(rawOperaterId) {
    const { accountType, accountId } = getPmsAccount();
    console.warn('[getOrderAccountIdentity] raw pms account:', {
        accountType,
        accountId,
        rawOperaterId
    });

    // 严格验证：如果没有accountType，说明会话异常，需要重新登录（中文注释）
    if (!accountType) {
        console.error('[getOrderAccountIdentity] 会话异常：缺少accountType，需要重新登录');
        throw new Error('会话异常，请重新登录');
    }

    let type = accountType;
    let id = accountId || rawOperaterId || '';

    // 验证accountId（中文注释）
    if (!id) {
        console.error('[getOrderAccountIdentity] 会话异常：缺少accountId，需要重新登录');
        throw new Error('会话异常，请重新登录');
    }

    if (type === 'hotel_group' && id && !id.startsWith('GROUP_ADMIN_')) {
        // 按要求为集团账号增加 GROUP_ADMIN_ 前缀
        id = 'GROUP_ADMIN_' + id;
    }

    if (type !== 'hotel_group' && type !== 'hotel_operater') {
        console.error('[getOrderAccountIdentity] 无效的accountType:', type);
        throw new Error('无效的账号类型，请重新登录');
    }

    return {
        account_type: type,
        account_id: id
    };
}

module.exports = {
    getPmsAccount,
    getLogOperaterId,
    getOrderAccountIdentity
};
