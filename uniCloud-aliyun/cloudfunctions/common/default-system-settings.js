'use strict'

// 默认系统设置清单（中文注释：用于新建酒店时复制为酒店级设置）
// 说明：
// - 每一项都定义 setting_key、setting_value、value_type、setting_description
// - 仅作为模板，不包含 hotel_id；初始化时会补充 hotel_id/scope/update_time 等

module.exports = [
  { setting_key: 'check_in_time', setting_value: '14:31', setting_description: '入住时间设定' },
  { setting_key: 'check_out_time', setting_value: '14:01', setting_description: '退房时间设定' }
]




