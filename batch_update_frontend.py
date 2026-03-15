#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
批量更新前端云函数调用脚本
将旧的云函数调用改为 old_hou_manage + action 参数
"""

import os
import re
from pathlib import Path

# 需要替换的云函数列表
CLOUD_FUNCTIONS = [
    # 登录模块
    'admin-login',
    # 仪表盘模块
    'get-dashboard-statistics', 'get-system-settings', 'update-system-setting',
    # 酒店管理模块
    'get-hotel-list', 'get-hotel-detail', 'add-hotel', 'update-hotel', 'delete-hotel',
    'get-area-list', 'get-marketer-list',
    # 房间管理模块
    'get-hotel-room-list', 'delete-hotel-room', 'get-room-specs', 'get-room-detail',
    'update-hotel-room', 'add-hotel-room',
    # 财务管理模块
    'get-recharge-records', 'update-hotel-balance', 'get-deposit-records', 'update-hotel-deposit',
    # 订单管理模块
    'getOrderList', 'getAreaList', 'auto_audit_order', 'getOrderDetail',
    'getOrderRoomDetails', 'saveRoomAssignments', 'getCleanerDailyStats2',
    # 人员管理模块
    'getPersonList', 'deletePerson', 'getPersonDetail', 'updatePerson', 'addPerson',
    # 商品管理模块
    'get-task-product-list', 'delete-task-product', 'get-product-specs',
    'save-product-specs', 'get-task-product-detail',
    # 房间规格模块
    'getRoomSpecs', 'deleteRoomSpec', 'getRoomSpecDetail', 'updateRoomSpec', 'addRoomSpec',
    # 测试模块
    'fix-duplicate-balance-records'
]

def update_file(file_path):
    """更新单个文件"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        updated = False
        
        for func_name in CLOUD_FUNCTIONS:
            # 匹配模式：name: 'function-name' 或 name: "function-name"
            pattern1 = rf"name:\s*['\"]({re.escape(func_name)})['\"]"
            
            if re.search(pattern1, content):
                print(f"  找到调用: {func_name}")
                
                # 替换 name 为 'old_hou_manage'
                content = re.sub(pattern1, "name: 'old_hou_manage'", content)
                
                # 在 data: { 后面添加 action 参数
                # 需要找到对应的 data: { 并添加 action
                # 这个比较复杂，需要精确匹配
                
                # 方法：找到 name: 'old_hou_manage' 后面的 data: {
                # 然后在 { 后面添加 action: 'func_name',
                
                # 使用更精确的正则
                pattern2 = r"(name:\s*['\"]old_hou_manage['\"],?\s*data:\s*\{)"
                replacement = rf"\1\n          action: '{func_name}',"
                content = re.sub(pattern2, replacement, content, count=1)
                
                updated = True
        
        if updated and content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            return True
        
        return False
        
    except Exception as e:
        print(f"  错误: {e}")
        return False

def main():
    """主函数"""
    print("开始批量更新前端云函数调用...")
    print("=" * 60)
    
    # 获取所有 Vue 文件
    pages_old_dir = Path('pages/old')
    
    if not pages_old_dir.exists():
        print(f"错误：目录不存在 {pages_old_dir}")
        return
    
    vue_files = list(pages_old_dir.rglob('*.vue'))
    
    print(f"找到 {len(vue_files)} 个 Vue 文件\n")
    
    updated_count = 0
    skipped_count = 0
    
    for vue_file in vue_files:
        print(f"处理: {vue_file}")
        
        if update_file(vue_file):
            print(f"  ✓ 已更新")
            updated_count += 1
        else:
            print(f"  - 无需更新")
            skipped_count += 1
        
        print()
    
    print("=" * 60)
    print(f"更新完成！")
    print(f"总文件数: {len(vue_files)}")
    print(f"已更新: {updated_count}")
    print(f"跳过: {skipped_count}")
    print("=" * 60)

if __name__ == '__main__':
    main()
