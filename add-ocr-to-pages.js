// 批量为页面添加 OCR 功能的脚本
const fs = require('fs');
const path = require('path');

// 需要添加 OCR 功能的页面列表
const pages = [
  'fangtai-report-room.vue',
  'fangtai-report-chuzulv.vue',
  'fangtai-report-cfrom.vue',
  'clean-order-report.vue',
  'clean-staff-performance.vue',
  'fangtai-finance-order.vue',
  'fangtai-finance-accbook.vue',
  'fangtai-clean-index.vue',
  'fangtai-cleaner-lst.vue',
  'cleaner-task-room-price.vue',
  'tt_locks_index.vue',
];

const basePath = path.join(__dirname, 'pages', 'fangtai');

// OCR 弹窗模板
const ocrPopupTemplate = `
    <!-- OCR 预览弹窗（中文注释） -->
    <uni-popup
      ref="ocrPreviewPopup"
      type="center"
      :mask-click="false"
      v-if="showOcrPreviewModal"
      class="ocr-preview-popup"
    >
      <view
        style="
          width: 1167px;
          max-width: 98vw;
          height: 92vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 9999;
        "
      >
        <view
          style="
            flex: 1;
            overflow: hidden;
            height: 100%;
            position: relative;
            z-index: 9999;
          "
        >
          <OcrPreview
            :isModal="true"
            @close="closeOcrPreviewModal"
            @success="handleOcrPreviewSuccess"
          />
        </view>
      </view>
    </uni-popup>`;

// OCR 方法模板
const ocrMethodsTemplate = `
    // 打开 OCR 预览弹窗（从导航栏触发）（中文注释）
    openOcrPreviewFromHeader() {
      console.log('🔍 收到导航栏 OCR 按钮点击事件')
      this.showOcrPreviewModal = true
      this.$nextTick(() => {
        try {
          this.$refs.ocrPreviewPopup && this.$refs.ocrPreviewPopup.open()
        } catch (e) {
          console.warn('打开 OCR 弹窗失败:', e)
        }
      })
    },

    // 关闭 OCR 预览弹窗（中文注释）
    closeOcrPreviewModal() {
      this.showOcrPreviewModal = false
      try {
        this.$refs.ocrPreviewPopup && this.$refs.ocrPreviewPopup.close()
      } catch (e) {}
    },

    // 处理 OCR 识别成功（中文注释）
    handleOcrPreviewSuccess(data) {
      console.log('✅ OCR 识别成功:', data)
      this.closeOcrPreviewModal()
    },
`;

function processFile(filename) {
  const filePath = path.join(basePath, filename);
  
  if (!fs.existsSync(filePath)) {
    console.log(`❌ 文件不存在: ${filename}`);
    return;
  }

  let content = fs.readFileSync(filePath, 'utf-8');
  let modified = false;

  // 1. 修改 FangtaiNavHeader 标签，添加事件监听
  if (content.includes('<FangtaiNavHeader') && !content.includes('@open-ocr-preview')) {
    content = content.replace(
      /<FangtaiNavHeader\s+active="([^"]+)"\s*\/>/g,
      '<FangtaiNavHeader active="$1" @open-ocr-preview="openOcrPreviewFromHeader" />'
    );
    modified = true;
    console.log(`✓ ${filename}: 添加事件监听`);
  }

  // 2. 添加 OcrPreview 导入
  if (!content.includes("import OcrPreview from")) {
    const importMatch = content.match(/import\s+FangtaiNavHeader\s+from[^\n]+/);
    if (importMatch) {
      const insertPos = content.indexOf(importMatch[0]) + importMatch[0].length;
      content = content.slice(0, insertPos) + 
        "\nimport OcrPreview from '@/pages/fangtai/ocr-preview.vue' // 引入 OCR 预览子组件（中文注释）" +
        content.slice(insertPos);
      modified = true;
      console.log(`✓ ${filename}: 添加 OcrPreview 导入`);
    }
  }

  // 3. 添加 uniPopup 导入（如果没有）
  if (!content.includes("import uniPopup from")) {
    const scriptMatch = content.match(/<script>[^]*?import/);
    if (scriptMatch) {
      const insertPos = content.indexOf(scriptMatch[0]) + scriptMatch[0].length - 6;
      content = content.slice(0, insertPos) + 
        "import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'\n" +
        content.slice(insertPos);
      modified = true;
      console.log(`✓ ${filename}: 添加 uniPopup 导入`);
    }
  }

  // 4. 在 components 中注册组件
  if (!content.includes('OcrPreview,')) {
    const componentsMatch = content.match(/components:\s*\{/);
    if (componentsMatch) {
      const insertPos = content.indexOf(componentsMatch[0]) + componentsMatch[0].length;
      content = content.slice(0, insertPos) + 
        "\n    uniPopup,\n    OcrPreview," +
        content.slice(insertPos);
      modified = true;
      console.log(`✓ ${filename}: 注册组件`);
    }
  }

  // 5. 在 data 中添加 showOcrPreviewModal
  if (!content.includes('showOcrPreviewModal')) {
    const dataReturnMatch = content.match(/data\(\)\s*\{[^]*?return\s*\{[^]*?\}/s);
    if (dataReturnMatch) {
      const dataBlock = dataReturnMatch[0];
      const lastBrace = dataBlock.lastIndexOf('}');
      const insertPos = content.indexOf(dataBlock) + lastBrace;
      content = content.slice(0, insertPos) + 
        ",\n      // OCR 预览弹窗控制（中文注释）\n      showOcrPreviewModal: false" +
        content.slice(insertPos);
      modified = true;
      console.log(`✓ ${filename}: 添加 data 属性`);
    }
  }

  // 6. 在 </template> 前添加 OCR 弹窗
  if (!content.includes('ocrPreviewPopup')) {
    const templateEndMatch = content.match(/\s*<\/view>\s*<\/template>/);
    if (templateEndMatch) {
      const insertPos = content.indexOf(templateEndMatch[0]);
      content = content.slice(0, insertPos) + 
        ocrPopupTemplate + "\n  </view>\n</template>" +
        content.slice(insertPos + templateEndMatch[0].length);
      modified = true;
      console.log(`✓ ${filename}: 添加 OCR 弹窗模板`);
    }
  }

  // 7. 在 methods 中添加 OCR 方法
  if (!content.includes('openOcrPreviewFromHeader')) {
    const methodsMatch = content.match(/methods:\s*\{/);
    if (methodsMatch) {
      const insertPos = content.indexOf(methodsMatch[0]) + methodsMatch[0].length;
      content = content.slice(0, insertPos) + 
        ocrMethodsTemplate +
        content.slice(insertPos);
      modified = true;
      console.log(`✓ ${filename}: 添加 OCR 方法`);
    }
  }

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`✅ ${filename}: 修改完成\n`);
  } else {
    console.log(`⏭️  ${filename}: 无需修改\n`);
  }
}

// 处理所有页面
console.log('开始批量添加 OCR 功能...\n');
pages.forEach(processFile);
console.log('批量处理完成！');
