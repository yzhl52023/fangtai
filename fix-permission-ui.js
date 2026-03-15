const fs = require('fs');
let content = fs.readFileSync('pages/fangtai/operater-manage.vue', 'utf8');

// 1. 替换模板中的 :checked 判断 - 让父级独立判断自己是否被选中
const oldCheckedPattern = /:checked="\s*isGroupResource\(resource\)\s*\?\s*areAllChildrenSelected\(resource\)\s*:\s*selectedResources\.includes\(\s*String\(resource\.resource_id\)\s*\)\s*"/;
const newChecked = ':checked="selectedResources.includes(String(resource.resource_id))"';
content = content.replace(oldCheckedPattern, newChecked);

// 2. 替换 toggleParentResource 方法
const oldToggleParent = /\/\/ 切换父级资源（有子节点：全选\/全不选；无子节点：当作功能权限本身）（中文注释）\s*toggleParentResource\(resource\)\s*\{[\s\S]*?^\s{4}\},/m;
const newToggleParent = `// 切换父级资源：独立控制页面访问权限，取消时同时取消所有子项（中文注释）
    toggleParentResource(resource) {
      const parentId = String(resource.resource_id)
      const isSelected = this.selectedResources.includes(parentId)
      
      if (isSelected) {
        // 取消父级：同时取消所有子项
        const children = this.getChildResources(resource.resource_id)
        const childIds = children.map((c) => String(c.resource_id))
        this.selectedResources = this.selectedResources.filter(
          (id) => id !== parentId && !childIds.includes(id)
        )
      } else {
        // 勾选父级
        this.selectedResources = [...this.selectedResources, parentId]
      }
    },`;
content = content.replace(oldToggleParent, newToggleParent);

// 3. 替换 toggleChildResource 方法
const oldToggleChild = /\/\/ 子节点切换后，父级勾选态由 areAllChildrenSelected\/areSomeChildrenSelected 计算得出（中文注释）\s*toggleChildResource\(parent, childId\)\s*\{[\s\S]*?this\.toggleResource\(String\(childId\)\)\s*\},/;
const newToggleChild = `// 切换子项：勾选子项时自动勾选父级（中文注释）
    toggleChildResource(parent, childId) {
      const parentId = String(parent.resource_id)
      const isChildSelected = this.selectedResources.includes(childId)
      
      if (isChildSelected) {
        // 取消子项
        this.selectedResources = this.selectedResources.filter((id) => id !== childId)
      } else {
        // 勾选子项：同时确保父级被勾选
        const newSelected = [...this.selectedResources, childId]
        if (!newSelected.includes(parentId)) {
          newSelected.push(parentId)
        }
        this.selectedResources = newSelected
      }
    },`;
content = content.replace(oldToggleChild, newToggleChild);

fs.writeFileSync('pages/fangtai/operater-manage.vue', content, 'utf8');
console.log('修改完成！');
