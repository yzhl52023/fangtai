<template>
  <view class="ocr-container">
      <!-- 顶部导航栏 -->
      <view class="nav-header">
        <view class="left">
          <text class="title">📷 OTA截图识别</text>
        </view>
        <view class="right">
          <button class="back-btn" @click="goBack">关闭</button>
        </view>
      </view>

      <!-- 主要内容区域 - 包含Tab和内容的完整容器 -->
      <view class="main-content-wrapper">
        <!-- 全局加载提示 -->
        <view v-if="isLoading" class="page-loading-overlay">
          <view class="loading-container">
            <view class="loading-spinner"></view>
            <text class="loading-text">{{ loadingText }}</text>
          </view>
        </view>

        <!-- Tab 切换 - 固定在顶部 -->
        <view class="tab-bar">
          <view
            class="tab-item"
            :class="{ active: currentTab === 'ctrip' }"
            @click="switchTab('ctrip')"
          >
            <text>携程</text>
          </view>
          <view
            class="tab-item"
            :class="{ active: currentTab === 'meituan' }"
            @click="switchTab('meituan')"
          >
            <text>美团</text>
          </view>
        </view>

        <!-- Tab 内容区域 - 可滚动 -->
        <view class="main-content">
          <!-- 携程 Tab 内容 -->
          <view v-if="currentTab === 'ctrip'" class="tab-content ctrip-tab">
            <!-- 上传区域 -->
            <view class="upload-section">
              <view class="upload-buttons-row">
                <button class="upload-btn primary" @click="readClipboard">
                  📋 读取剪贴板截图
                </button>
                <button class="upload-btn secondary" @click="uploadImage">
                  📁 手动上传图片
                </button>
                <button class="upload-btn example" @click="showExampleImage">
                  🖼️ 图片示例
                </button>
                
                <!-- 快捷提示 -->
                <view class="quick-tip">
                  <text class="tip-icon">💡</text>
                  <text class="tip-text"
                    >快捷方式：复制截图后，按 <kbd>Ctrl + V</kbd> 直接粘贴</text
                  >
                </view>
              </view>

              <!-- 图片预览 -->
              <view
                v-if="uploadedImages.length > 0"
                class="image-preview-list"
              >
                <view
                  v-for="(img, index) in uploadedImages"
                  :key="index"
                  class="image-preview-item"
                >
                  <image :src="img" mode="aspectFit" class="preview-image" />
                  <view class="remove-btn" @click="removeImage(index)"
                    >×</view
                  >
                </view>
              </view>

              <button
                v-if="uploadedImages.length > 0"
                class="recognize-btn"
                @click="startRecognize"
              >
                🔍 开始识别
              </button>
            </view>

            <!-- 识别结果预览 -->
            <view v-if="ocrResult" class="result-section">
              <view class="result-card">
                <view class="result-title"
                  >✅ 识别结果 - 点击内容块选择信息</view
                >

                <!-- 基本信息内容块 -->
                <view class="info-group">
                  <view class="group-title">基本信息</view>

                  <!-- 客人姓名内容块 -->
                  <view class="field-section">
                    <text class="field-label">客人姓名</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .tenant_name"
                          :key="'name_' + idx"
                          class="content-block"
                          :class="{
                            selected: selectedBlocks.tenant_name === idx,
                          }"
                          @click="selectBlock('tenant_name', idx, item.value)"
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.tenant_name"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 联系号码内容块 -->
                  <view class="field-section">
                    <text class="field-label">联系号码</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .phone_no"
                          :key="'phone_' + idx"
                          class="content-block"
                          :class="{ selected: selectedBlocks.phone_no === idx }"
                          @click="selectBlock('phone_no', idx, item.value)"
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.phone_no"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 订单来源和付款方式 - 同一行 -->
                  <view class="field-row">
                    <!-- 订单来源选择 -->
                    <view class="field-section select-wrapper">
                      <text class="field-label">订单来源</text>
                      <view
                        class="custom-select"
                        @click.stop="toggleOrdFromSelect"
                      >
                        <text class="select-text">{{
                          formData.ord_from || '请选择订单来源'
                        }}</text>
                        <text class="select-arrow">▼</text>
                      </view>
                      <view
                        v-if="showOrdFromSelect"
                        class="select-dropdown"
                        @click.stop
                      >
                        <view
                          v-for="(item, index) in ordFromOptions"
                          :key="index"
                          class="select-option"
                          :class="{ active: formData.ord_from === item }"
                          @click.stop="selectOrdFrom(item)"
                        >
                          {{ item }}
                        </view>
                      </view>
                    </view>

                    <!-- 付款方式选择 -->
                    <view class="field-section select-wrapper">
                      <text class="field-label">付款方式</text>
                      <view
                        class="custom-select"
                        @click.stop="togglePayTypeSelect"
                      >
                        <text class="select-text">{{
                          formData.ord_pay_type || '请选择付款方式'
                        }}</text>
                        <text class="select-arrow">▼</text>
                      </view>
                      <view
                        v-if="showPayTypeSelect"
                        class="select-dropdown"
                        @click.stop
                      >
                        <view
                          v-for="(item, index) in ordPayTypeOptions"
                          :key="index"
                          class="select-option"
                          :class="{ active: formData.ord_pay_type === item }"
                          @click.stop="selectPayType(item)"
                        >
                          {{ item }}
                        </view>
                      </view>
                    </view>
                  </view>
                </view>

                <!-- 房间信息内容块 -->
                <view class="info-group">
                  <view class="group-title">房间信息</view>

                  <!-- 客房名称内容块 -->
                  <view class="field-section">
                    <text class="field-label">客房名称</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .room_name"
                          :key="'room_' + idx"
                          class="content-block"
                          :class="{
                            selected: selectedBlocks.room_name === idx,
                          }"
                          @click="selectBlock('room_name', idx, item.value)"
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.room_name"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 匹配客房类型选择器（新增） -->
                  <view class="field-section spec-selector-inline">
                    <text class="field-label-red">匹配客房类型</text>
                    <view class="spec-select-wrapper">
                      <view class="custom-select" @click.stop="toggleSpecSelect">
                        <text class="select-text">
                          {{ selectedSpecName || (hotelRoomSpecs.length > 0 ? '请选择房间规格' : '正在加载...') }}
                          <text v-if="isAutoMatched" class="auto-match-tag">✅ 自动匹配</text>
                        </text>
                        <text class="select-arrow">▼</text>
                        <text v-if="hotelRoomSpecs.length > 0" class="spec-count">({{ hotelRoomSpecs.length }}个)</text>
                      </view>
                      <view
                        v-if="showSpecSelect && hotelRoomSpecs.length > 0"
                        class="select-dropdown-spec"
                        @click.stop
                      >
                        <view
                          v-for="spec in hotelRoomSpecs"
                          :key="spec.hotel_spec_id"
                          class="select-option"
                          :class="{ active: formData.spec_id === spec.hotel_spec_id }"
                          @click.stop="selectSpec(spec)"
                        >
                          {{ spec.hotel_spec_name }} | {{ spec.beds_num }}张床 | {{ spec.area }}㎡
                        </view>
                      </view>
                    </view>
                  </view>

                  <!-- 入住日期内容块 -->
                  <view class="field-section">
                    <text class="field-label">入住日期</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .check_in_date"
                          :key="'checkin_' + idx"
                          class="content-block"
                          :class="{
                            selected: selectedBlocks.check_in_date === idx,
                          }"
                          @click="selectBlock('check_in_date', idx, item.value)"
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.check_in_date"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 离店日期内容块 -->
                  <view class="field-section">
                    <text class="field-label">离店日期</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .check_out_date"
                          :key="'checkout_' + idx"
                          class="content-block"
                          :class="{
                            selected: selectedBlocks.check_out_date === idx,
                          }"
                          @click="
                            selectBlock('check_out_date', idx, item.value)
                          "
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.check_out_date"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 每日价格内容块 -->
                  <view class="field-section">
                    <text class="field-label">每日价格</text>
                    <view class="daily-prices-display">
                      <view
                        v-for="(price, date) in formData.daily_prices"
                        :key="date"
                        class="price-item"
                        :class="{ estimated: estimatedDates.includes(date) }"
                      >
                        <text class="date">{{ date }}</text>
                        <input
                          class="price-input"
                          type="number"
                          v-model="formData.daily_prices[date]"
                          @input="recalculateTotalPrice"
                        />
                        <text v-if="estimatedDates.includes(date)" class="warning-icon" title="此价格为估算，请核对">⚠️</text>
                      </view>
                    </view>
                    <view class="total-price-row">
                      <text class="total-label">总价：</text>
                      <text class="total-value"
                        >¥{{ calculatedTotalPrice }}</text
                      >
                    </view>
                  </view>
                </view>

                <!-- AI识别提示 -->
                <view class="ai-warning-tip">
                  <text class="warning-icon">⚠️</text>
                  <text class="warning-text">AI识别图片文字可能不正确，请仔细核对数据的准确性。</text>
                </view>

                <!-- 操作按钮 -->
                <view class="action-buttons">
                  <button class="action-btn cancel" @click="resetForm">
                    重新识别
                  </button>
                  <button class="action-btn confirm" @click="confirmResult">
                    确认并创建订单
                  </button>
                </view>
              </view>
            </view>
          </view>

          <!-- 美团 Tab 内容 -->
          <view v-if="currentTab === 'meituan'" class="tab-content meituan-tab">
            <!-- 上传区域 -->
            <view class="upload-section">
              <view class="upload-buttons-row">
                <button class="upload-btn primary" @click="readClipboard">
                  📋 读取剪贴板截图
                </button>
                <button class="upload-btn secondary" @click="uploadImage">
                  📁 手动上传图片
                </button>
                <button class="upload-btn example" @click="showExampleImage">
                  🖼️ 图片示例
                </button>
                
                <!-- 快捷提示 -->
                <view class="quick-tip">
                  <text class="tip-icon">💡</text>
                  <text class="tip-text"
                    >快捷方式：复制截图后，按 <kbd>Ctrl + V</kbd> 直接粘贴</text
                  >
                </view>
              </view>

              <!-- 图片预览 -->
              <view
                v-if="uploadedImages.length > 0"
                class="image-preview-list"
              >
                <view
                  v-for="(img, index) in uploadedImages"
                  :key="index"
                  class="image-preview-item"
                >
                  <image :src="img" mode="aspectFit" class="preview-image" />
                  <view class="remove-btn" @click="removeImage(index)"
                    >×</view
                  >
                </view>
              </view>

              <button
                v-if="uploadedImages.length > 0"
                class="recognize-btn"
                @click="startRecognize"
              >
                🔍 开始识别
              </button>
            </view>

            <!-- 识别结果预览 -->
            <view v-if="ocrResult" class="result-section">
              <view class="result-card">
                <view class="result-title"
                  >✅ 识别结果 - 点击内容块选择信息</view
                >

                <!-- 基本信息内容块 -->
                <view class="info-group">
                  <view class="group-title">基本信息</view>

                  <!-- 客人姓名内容块 -->
                  <view class="field-section">
                    <text class="field-label">客人姓名</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .tenant_name"
                          :key="'name_' + idx"
                          class="content-block"
                          :class="{
                            selected: selectedBlocks.tenant_name === idx,
                          }"
                          @click="selectBlock('tenant_name', idx, item.value)"
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.tenant_name"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 联系号码内容块 -->
                  <view class="field-section">
                    <text class="field-label">联系号码</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .phone_no"
                          :key="'phone_' + idx"
                          class="content-block"
                          :class="{ selected: selectedBlocks.phone_no === idx }"
                          @click="selectBlock('phone_no', idx, item.value)"
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.phone_no"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 订单来源和付款方式 - 同一行 -->
                  <view class="field-row">
                    <!-- 订单来源选择 -->
                    <view class="field-section select-wrapper">
                      <text class="field-label">订单来源</text>
                      <view
                        class="custom-select"
                        @click.stop="toggleOrdFromSelect"
                      >
                        <text class="select-text">{{
                          formData.ord_from || '请选择订单来源'
                        }}</text>
                        <text class="select-arrow">▼</text>
                      </view>
                      <view
                        v-if="showOrdFromSelect"
                        class="select-dropdown"
                        @click.stop
                      >
                        <view
                          v-for="(item, index) in ordFromOptions"
                          :key="index"
                          class="select-option"
                          :class="{ active: formData.ord_from === item }"
                          @click.stop="selectOrdFrom(item)"
                        >
                          {{ item }}
                        </view>
                      </view>
                    </view>

                    <!-- 付款方式选择 -->
                    <view class="field-section select-wrapper">
                      <text class="field-label">付款方式</text>
                      <view
                        class="custom-select"
                        @click.stop="togglePayTypeSelect"
                      >
                        <text class="select-text">{{
                          formData.ord_pay_type || '请选择付款方式'
                        }}</text>
                        <text class="select-arrow">▼</text>
                      </view>
                      <view
                        v-if="showPayTypeSelect"
                        class="select-dropdown"
                        @click.stop
                      >
                        <view
                          v-for="(item, index) in ordPayTypeOptions"
                          :key="index"
                          class="select-option"
                          :class="{ active: formData.ord_pay_type === item }"
                          @click.stop="selectPayType(item)"
                        >
                          {{ item }}
                        </view>
                      </view>
                    </view>
                  </view>
                </view>

                <!-- 房间信息内容块 -->
                <view class="info-group">
                  <view class="group-title">房间信息</view>

                  <!-- 客房名称内容块 -->
                  <view class="field-section">
                    <text class="field-label">客房名称</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .room_name"
                          :key="'room_' + idx"
                          class="content-block"
                          :class="{
                            selected: selectedBlocks.room_name === idx,
                          }"
                          @click="selectBlock('room_name', idx, item.value)"
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.room_name"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 匹配客房类型选择器（新增） -->
                  <view class="field-section spec-selector-inline">
                    <text class="field-label-red">匹配客房类型</text>
                    <view class="spec-select-wrapper">
                      <view class="custom-select" @click.stop="toggleSpecSelect">
                        <text class="select-text">
                          {{ selectedSpecName || (hotelRoomSpecs.length > 0 ? '请选择房间规格' : '正在加载...') }}
                          <text v-if="isAutoMatched" class="auto-match-tag">✅ 自动匹配</text>
                        </text>
                        <text class="select-arrow">▼</text>
                        <text v-if="hotelRoomSpecs.length > 0" class="spec-count">({{ hotelRoomSpecs.length }}个)</text>
                      </view>
                      <view
                        v-if="showSpecSelect && hotelRoomSpecs.length > 0"
                        class="select-dropdown-spec"
                        @click.stop
                      >
                        <view
                          v-for="spec in hotelRoomSpecs"
                          :key="spec.hotel_spec_id"
                          class="select-option"
                          :class="{ active: formData.spec_id === spec.hotel_spec_id }"
                          @click.stop="selectSpec(spec)"
                        >
                          {{ spec.hotel_spec_name }} | {{ spec.beds_num }}张床 | {{ spec.area }}㎡
                        </view>
                      </view>
                    </view>
                  </view>

                  <!-- 入住日期内容块 -->
                  <view class="field-section">
                    <text class="field-label">入住日期</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .check_in_date"
                          :key="'checkin_' + idx"
                          class="content-block"
                          :class="{
                            selected: selectedBlocks.check_in_date === idx,
                          }"
                          @click="selectBlock('check_in_date', idx, item.value)"
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.check_in_date"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 离店日期内容块 -->
                  <view class="field-section">
                    <text class="field-label">离店日期</text>
                    <view class="field-content">
                      <view class="content-blocks">
                        <view
                          v-for="(item, idx) in ocrResult.extractedFields
                            .check_out_date"
                          :key="'checkout_' + idx"
                          class="content-block"
                          :class="{
                            selected: selectedBlocks.check_out_date === idx,
                          }"
                          @click="
                            selectBlock('check_out_date', idx, item.value)
                          "
                        >
                          <text class="block-value">{{
                            item.value || '未识别'
                          }}</text>
                          <text class="block-confidence">{{
                            getConfidenceText(item.confidence)
                          }}</text>
                        </view>
                      </view>
                      <input
                        class="input"
                        v-model="formData.check_out_date"
                        placeholder="点击上方内容块选择，或手动输入"
                      />
                    </view>
                  </view>

                  <!-- 每日价格内容块 -->
                  <view class="field-section">
                    <text class="field-label">每日价格</text>
                    <view class="daily-prices-display">
                      <view
                        v-for="(price, date) in formData.daily_prices"
                        :key="date"
                        class="price-item"
                        :class="{ estimated: estimatedDates.includes(date) }"
                      >
                        <text class="date">{{ date }}</text>
                        <input
                          class="price-input"
                          type="number"
                          v-model="formData.daily_prices[date]"
                          @input="recalculateTotalPrice"
                        />
                        <text v-if="estimatedDates.includes(date)" class="warning-icon" title="此价格为估算，请核对">⚠️</text>
                      </view>
                    </view>
                    <view class="total-price-row">
                      <text class="total-label">总价：</text>
                      <text class="total-value"
                        >¥{{ calculatedTotalPrice }}</text
                      >
                    </view>
                  </view>
                </view>

                <!-- AI识别提示 -->
                <view class="ai-warning-tip">
                  <text class="warning-icon">⚠️</text>
                  <text class="warning-text">AI识别图片文字可能不正确，请仔细核对数据的准确性。</text>
                </view>

                <!-- 操作按钮 -->
                <view class="action-buttons">
                  <button class="action-btn cancel" @click="resetForm">
                    重新识别
                  </button>
                  <button class="action-btn confirm" @click="confirmResult">
                    确认并创建订单
                  </button>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 图片示例弹窗 -->
      <view v-if="showExampleModal" class="example-modal-overlay" @click="closeExampleModal">
        <view class="example-modal-content" @click.stop>
          <view class="example-modal-header">
            <text class="example-modal-title">{{ currentTab === 'meituan' ? '美团' : '携程' }}截图示例</text>
            <view class="example-modal-close" @click="closeExampleModal">×</view>
          </view>
          <view class="example-modal-body">
            <image 
              :src="currentTab === 'meituan' ? '/static/images/m4.png' : '/static/images/x1.png'" 
              mode="widthFix" 
              class="example-image"
            />
            <view class="example-tip">
              <text>💡 请按照示例截图格式上传图片，以获得最佳识别效果</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    isModal: { type: Boolean, default: false },
  },
  data() {
    return {
      hotelInfo: {},
      operaterInfo: {},
      currentTab: 'ctrip',
      uploadedImages: [],
      isLoading: false,
      loadingText: '',
      ocrResult: null,
      selectedBlocks: {}, // 用户选择的内容块
      formData: {
        // 表单数据
        tenant_name: '',
        phone_no: '',
        ord_from: '',
        ord_pay_type: '',
        room_name: '',
        spec_id: '', // 新增：选中的房间规格ID
        check_in_date: '',
        check_out_date: '',
        daily_prices: {},
      },
      // 订单来源选项（来自 fangtai_ord.schema.json 的 ord_from 枚举）
      ordFromOptions: [
        '线下客人',
        '携程',
        '去哪儿网',
        '飞猪',
        '美团',
        '艺龙',
        '同城',
        '途家',
        '大众点评',
        'booking',
        '小猪短租',
        '美团酒店',
        '智行',
      ],
      // 付款方式选项（来自 fangtai_ord.schema.json 的 ord_pay_type 枚举）
      ordPayTypeOptions: ['到店现付', '已担保', '全额预付', '会员卡预付'],
      calculatedTotalPrice: 0, // 计算的总价
      showOrdFromSelect: false, // 控制订单来源下拉显示
      showPayTypeSelect: false, // 控制付款方式下拉显示
      estimatedDates: [], // 标记哪些日期的价格是估算的
      // 房型偏好相关
      hotelRoomSpecs: [], // 房间规格列表
      selectedSpecName: '', // 选中的规格名称
      showSpecSelect: false, // 是否显示规格选择器
      isAutoMatched: false, // 是否自动匹配
      showExampleModal: false, // 是否显示图片示例弹窗
    }
  },
  created() {
    const isLoggedIn = this.checkLoginStatus()
    if (isLoggedIn) {
      this.loadHotelRoomSpecs()
    }
  },
  mounted() {
    // 监听全局粘贴事件（中文注释）
    this.addPasteListener()

    // 调试：打印选项数组
    console.log('📋 [OCR] ========== 页面加载调试 ==========')
    console.log('📋 [OCR] 订单来源选项数量:', this.ordFromOptions.length)
    console.log('📋 [OCR] 订单来源选项:', this.ordFromOptions)
    console.log('📋 [OCR] 付款方式选项数量:', this.ordPayTypeOptions.length)
    console.log('📋 [OCR] 付款方式选项:', this.ordPayTypeOptions)
    console.log('📋 [OCR] 当前订单来源值:', this.formData.ord_from)
    console.log('📋 [OCR] 当前付款方式值:', this.formData.ord_pay_type)
    console.log('📋 [OCR] ====================================')
  },
  beforeDestroy() {
    // 移除粘贴事件监听（中文注释）
    this.removePasteListener()
  },
  methods: {
    // 添加粘贴事件监听（中文注释）
    addPasteListener() {
      // #ifdef H5
      if (typeof document !== 'undefined') {
        document.addEventListener('paste', this.handlePaste)
        console.log('✅ [OCR] 已添加 Ctrl+V 粘贴监听')
      }
      // #endif
    },
    // 移除粘贴事件监听（中文注释）
    removePasteListener() {
      // #ifdef H5
      if (typeof document !== 'undefined') {
        document.removeEventListener('paste', this.handlePaste)
        console.log('✅ [OCR] 已移除 Ctrl+V 粘贴监听')
      }
      // #endif
    },
    // 处理粘贴事件（中文注释）
    handlePaste(event) {
      console.log('📋 [OCR] 检测到粘贴事件')

      // 获取剪贴板数据
      const clipboardData = event.clipboardData || window.clipboardData
      if (!clipboardData) {
        console.log('❌ [OCR] 无法获取剪贴板数据')
        return
      }

      const items = clipboardData.items
      if (!items || items.length === 0) {
        console.log('❌ [OCR] 剪贴板为空')
        return
      }

      // 遍历剪贴板项目，查找图片
      let foundImage = false
      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        console.log('📋 [OCR] 剪贴板项目类型:', item.type)

        // 检查是否是图片
        if (item.type.indexOf('image') !== -1) {
          foundImage = true
          const blob = item.getAsFile()

          if (blob) {
            // 转换为 base64
            const reader = new FileReader()
            reader.onload = (e) => {
              this.uploadedImages.push(e.target.result)
              console.log('✅ [OCR] 图片已添加到预览区')

              uni.showToast({
                title: '已粘贴图片',
                icon: 'success',
                duration: 1500,
              })
            }
            reader.onerror = () => {
              uni.showToast({
                title: '读取图片失败',
                icon: 'none',
              })
            }
            reader.readAsDataURL(blob)
          }
          break
        }
      }

      if (!foundImage) {
        console.log('⚠️ [OCR] 剪贴板中没有图片')
        uni.showToast({
          title: '剪贴板中没有图片',
          icon: 'none',
          duration: 1500,
        })
      }
    },
    // 检查登录状态
    checkLoginStatus() {
      const token = uni.getStorageSync('fangtai_token')
      const operaterInfo = uni.getStorageSync('fangtai_operater')
      const hotelInfo = uni.getStorageSync('fangtai_hotel')

      if (!token || !operaterInfo || !hotelInfo) {
        uni.redirectTo({
          url: '/pages/fangtai/login',
        })
        return false
      }

      this.operaterInfo = operaterInfo
      this.hotelInfo = hotelInfo
      return true
    },

    // 切换 Tab
    switchTab(tab) {
      console.log('📋 [OCR] 切换Tab:', tab)
      this.currentTab = tab
      
      // 切换Tab时清空之前的识别结果
      this.ocrResult = null
      this.formData = {
        tenant_name: '',
        phone_no: '',
        ord_from: '',
        ord_pay_type: '',
        room_name: '',
        spec_id: '',
        check_in_date: '',
        check_out_date: '',
        daily_prices: {},
      }
      this.selectedBlocks = {}
      this.calculatedTotalPrice = 0
      this.estimatedDates = []
      
      console.log('✅ [OCR] Tab切换完成，已清空表单数据')
    },

    // 读取剪贴板
    async readClipboard() {
      try {
        // #ifdef H5
        // 检查浏览器是否支持剪贴板 API
        if (!navigator.clipboard || !navigator.clipboard.read) {
          uni.showToast({
            title: '浏览器不支持读取剪贴板，请使用 Chrome/Edge 浏览器',
            icon: 'none',
            duration: 3000,
          })
          return
        }

        // 请求剪贴板权限并读取
        try {
          const clipboardItems = await navigator.clipboard.read()
          let foundImage = false

          for (const clipboardItem of clipboardItems) {
            for (const type of clipboardItem.types) {
              if (type.startsWith('image/')) {
                const blob = await clipboardItem.getType(type)
                const reader = new FileReader()
                reader.onload = (e) => {
                  this.uploadedImages.push(e.target.result)
                  uni.showToast({
                    title: '已读取剪贴板图片',
                    icon: 'success',
                  })
                }
                reader.readAsDataURL(blob)
                foundImage = true
                return
              }
            }
          }

          if (!foundImage) {
            uni.showToast({
              title: '剪贴板中没有图片，请先复制截图',
              icon: 'none',
              duration: 2000,
            })
          }
        } catch (permissionError) {
          console.error('剪贴板权限错误:', permissionError)
          uni.showToast({
            title: '请允许访问剪贴板权限',
            icon: 'none',
            duration: 2000,
          })
        }
        // #endif

        // #ifndef H5
        uni.showToast({
          title: '此功能仅支持 H5 浏览器',
          icon: 'none',
        })
        // #endif
      } catch (e) {
        console.error('读取剪贴板失败:', e)
        uni.showToast({
          title: '读取剪贴板失败: ' + (e.message || '未知错误'),
          icon: 'none',
          duration: 3000,
        })
      }
    },

    // 手动上传图片
    uploadImage() {
      // #ifdef H5
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.multiple = true
      input.onchange = (e) => {
        const files = e.target.files
        if (!files || files.length === 0) {
          return
        }

        let loadedCount = 0
        const totalFiles = files.length

        for (let i = 0; i < files.length; i++) {
          const file = files[i]

          // 检查文件类型
          if (!file.type.startsWith('image/')) {
            uni.showToast({
              title: `文件 ${file.name} 不是图片`,
              icon: 'none',
            })
            continue
          }

          // 检查文件大小（限制 10MB）
          if (file.size > 10 * 1024 * 1024) {
            uni.showToast({
              title: `文件 ${file.name} 超过 10MB`,
              icon: 'none',
            })
            continue
          }

          const reader = new FileReader()
          reader.onload = (event) => {
            this.uploadedImages.push(event.target.result)
            loadedCount++

            if (loadedCount === totalFiles) {
              uni.showToast({
                title: `已上传 ${loadedCount} 张图片`,
                icon: 'success',
              })
            }
          }
          reader.onerror = () => {
            uni.showToast({
              title: `读取文件 ${file.name} 失败`,
              icon: 'none',
            })
          }
          reader.readAsDataURL(file)
        }
      }
      input.click()
      // #endif

      // #ifndef H5
      uni.chooseImage({
        count: 9,
        sizeType: ['original', 'compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          this.uploadedImages.push(...res.tempFilePaths)
          uni.showToast({
            title: `已上传 ${res.tempFilePaths.length} 张图片`,
            icon: 'success',
          })
        },
        fail: (err) => {
          console.error('选择图片失败:', err)
          uni.showToast({
            title: '选择图片失败',
            icon: 'none',
          })
        },
      })
      // #endif
    },

    // 移除图片
    removeImage(index) {
      this.uploadedImages.splice(index, 1)
    },

    // 开始识别
    async startRecognize() {
      if (this.uploadedImages.length === 0) {
        uni.showToast({
          title: '请先上传图片',
          icon: 'none',
        })
        return
      }

      this.isLoading = true
      this.loadingText = '正在识别中...'

      try {
        console.log('🔍 [OCR] 开始识别，图片数量:', this.uploadedImages.length)
        console.log('🔍 [OCR] 酒店ID:', this.hotelInfo.hotel_id)

        const { result } = await uniCloud.callFunction({
          name: 'ocr-manage-pc',
          data: {
            action: 'recognize',
            data: {
              images: this.uploadedImages,
              hotel_id: this.hotelInfo.hotel_id,
              platform: this.currentTab,  // 传递当前Tab（ctrip 或 meituan）
            },
          },
        })

        console.log('✅ [OCR] 识别结果:', result)

        if (result.code === 0) {
          const fields = result.data.extractedFields

          // 保存完整的识别结果
          this.ocrResult = {
            extractedFields: fields,
          }

          // 自动设置订单来源
          this.formData.ord_from = fields.ord_from?.[0]?.value || ''
          console.log('📋 [OCR] 设置订单来源:', this.formData.ord_from)
          console.log('📋 [OCR] 当前Tab:', this.currentTab)
          console.log('📋 [OCR] 当前订单来源选项:', this.ordFromOptions)

          // 根据当前Tab自动设置订单来源（如果识别结果为空）
          if (!this.formData.ord_from) {
            if (this.currentTab === 'meituan') {
              this.formData.ord_from = '美团'
              console.log('📋 [OCR] 根据Tab自动设置订单来源为: 美团')
            } else if (this.currentTab === 'ctrip') {
              this.formData.ord_from = '携程'
              console.log('📋 [OCR] 根据Tab自动设置订单来源为: 携程')
            }
          }

          // 如果是 OTA 平台，自动设置付款方式为"全额预付"
          const otaPlatforms = [
            '携程',
            '去哪儿网',
            '飞猪',
            '美团',
            '艺龙',
            '同城',
            '途家',
            '大众点评',
            'booking',
            '小猪短租',
            '美团酒店',
            '智行',
          ]
          if (otaPlatforms.includes(this.formData.ord_from)) {
            this.formData.ord_pay_type = '全额预付'
            console.log('📋 [OCR] 自动设置付款方式为: 全额预付')
          }
          console.log('📋 [OCR] 当前付款方式选项:', this.ordPayTypeOptions)

          // 初始化每日价格
          if (fields.daily_prices?.[0]?.value) {
            this.formData.daily_prices = fields.daily_prices[0].value
            // 设置估算的日期列表
            this.estimatedDates = fields.daily_prices[0].estimatedDates || []
            console.log('📋 [OCR] 估算的日期:', this.estimatedDates)
            this.recalculateTotalPrice()
          }

          // 自动选中每个字段的第一个内容块
          this.autoSelectFirstBlocks(fields)

          console.log('✅ [OCR] 识别结果已构造:', this.ocrResult)

          uni.showToast({
            title: '识别成功，请点击内容块选择信息',
            icon: 'success',
            duration: 2000,
          })
        } else {
          console.error('❌ [OCR] 识别失败:', result.message)
          uni.showToast({
            title: result.message || '识别失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (e) {
        console.error('❌ [OCR] 识别异常:', e)
        uni.showToast({
          title: '识别失败: ' + (e.message || '未知错误'),
          icon: 'none',
          duration: 3000,
        })
      } finally {
        this.isLoading = false
      }
    },

    // 选择内容块
    selectBlock(field, index, value) {
      this.selectedBlocks[field] = index
      this.formData[field] = value

      // 如果选择了日期，重新生成每日价格列表
      if (field === 'check_in_date' || field === 'check_out_date') {
        this.regenerateDailyPrices()
      }

      // 如果选择了房型名称，触发房型匹配
      if (field === 'room_name') {
        this.matchRoomType(value)
      }
    },

    // 自动选中每个字段的第一个内容块
    autoSelectFirstBlocks(fields) {
      const fieldNames = [
        'tenant_name',
        'phone_no',
        'room_name',
        'check_in_date',
        'check_out_date',
      ]

      for (const fieldName of fieldNames) {
        const fieldData = fields[fieldName]
        if (fieldData && Array.isArray(fieldData) && fieldData.length > 0) {
          // 选中第一个内容块（索引为0）
          const firstItem = fieldData[0]
          if (firstItem && firstItem.value) {
            this.selectBlock(fieldName, 0, firstItem.value)
            console.log(`✅ [OCR] 自动选中 ${fieldName}: ${firstItem.value}`)
          }
        }
      }
    },

    // 获取置信度文本
    getConfidenceText(confidence) {
      if (!confidence) return ''
      if (confidence >= 0.9) return '高'
      if (confidence >= 0.7) return '中'
      return '低'
    },

    // 重新生成每日价格列表
    regenerateDailyPrices() {
      if (!this.formData.check_in_date || !this.formData.check_out_date) {
        return
      }

      const checkIn = new Date(this.formData.check_in_date)
      const checkOut = new Date(this.formData.check_out_date)
      const days = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))

      if (days <= 0) {
        return
      }

      // 保留已有的价格，为新日期生成默认价格
      const newDailyPrices = {}
      for (let i = 0; i < days; i++) {
        const date = new Date(checkIn)
        date.setDate(date.getDate() + i)
        const dateStr = date.toISOString().split('T')[0]
        newDailyPrices[dateStr] = this.formData.daily_prices[dateStr] || 0
      }

      this.formData.daily_prices = newDailyPrices
      this.recalculateTotalPrice()
    },

    // 重新计算总价
    recalculateTotalPrice() {
      let total = 0
      for (const date in this.formData.daily_prices) {
        total += parseFloat(this.formData.daily_prices[date]) || 0
      }
      this.calculatedTotalPrice = total.toFixed(2)
    },

    // 加载房间规格列表
    async loadHotelRoomSpecs() {
      try {
        console.log('🔍 [OCR] 开始加载房间规格...')
        console.log('🔍 [OCR] 酒店信息:', this.hotelInfo)
        console.log('🔍 [OCR] 酒店ID:', this.hotelInfo.hotel_id)

        if (!this.hotelInfo || !this.hotelInfo.hotel_id) {
          console.error('❌ [OCR] 酒店信息为空，无法加载房间规格')
          uni.showToast({
            title: '酒店信息为空',
            icon: 'none',
          })
          return
        }

        const db = uniCloud.database()
        const res = await db
          .collection('hotel_room_spec')
          .where({ hotel_id: this.hotelInfo.hotel_id })
          .get()

        console.log('🔍 [OCR] 数据库查询结果:', res)
        console.log('🔍 [OCR] res.result:', res.result)
        console.log('🔍 [OCR] res.result.data:', res.result?.data)
        
        // 修复：数据在 res.result.data 中
        const data = res.result?.data || res.data || []
        this.hotelRoomSpecs = data
        
        console.log('✅ [OCR] 房间规格加载成功，数量:', this.hotelRoomSpecs.length)
        console.log('✅ [OCR] hotelRoomSpecs 赋值后:', this.hotelRoomSpecs)
        
        if (this.hotelRoomSpecs.length > 0) {
          console.log('✅ [OCR] 房间规格列表:', this.hotelRoomSpecs)
        } else {
          console.warn('⚠️ [OCR] 该酒店没有配置房间规格')
          uni.showToast({
            title: '该酒店没有配置房间规格',
            icon: 'none',
            duration: 2000,
          })
        }
      } catch (e) {
        console.error('❌ [OCR] 加载房间规格失败:', e)
        console.error('❌ [OCR] 错误详情:', e.message, e.stack)
        uni.showToast({
          title: '加载房间规格失败: ' + e.message,
          icon: 'none',
        })
      }
    },

    // 获取偏好的房间规格（根据客房名称自动匹配）
    getPreferredSpecId(roomName) {
      if (!roomName || this.hotelRoomSpecs.length === 0) {
        return ''
      }

      let bestSpec = null
      let bestPosition = -1

      // 根据当前Tab选择字段
      const fieldName =
        this.currentTab === 'meituan' ? 'pianhao_str_meituan' : 'pianhao_str'

      this.hotelRoomSpecs.forEach((spec) => {
        const pianhaoStr = spec[fieldName] || ''
        if (!pianhaoStr) return

        const preferences = pianhaoStr.split(',').map((s) => s.trim())
        const position = preferences.indexOf(roomName)

        if (
          position !== -1 &&
          (bestPosition === -1 || position < bestPosition)
        ) {
          bestPosition = position
          bestSpec = spec
        }
      })

      if (bestSpec) {
        console.log(
          '✅ [OCR] 自动匹配房型:',
          roomName,
          '->',
          bestSpec.hotel_spec_name
        )
      }

      return bestSpec ? bestSpec.hotel_spec_id : ''
    },

    // 保存房间偏好到数据库
    async saveRoomPreference(roomName, specId) {
      if (!roomName || !specId) return

      try {
        const spec = this.hotelRoomSpecs.find(
          (s) => s.hotel_spec_id === specId
        )
        if (!spec) return

        // 根据当前Tab选择字段
        const fieldName =
          this.currentTab === 'meituan' ? 'pianhao_str_meituan' : 'pianhao_str'

        const currentPianhaoStr = spec[fieldName] || ''
        const newPianhaoStr = this.updatePreferenceString(
          currentPianhaoStr,
          roomName
        )

        const db = uniCloud.database()
        await db
          .collection('hotel_room_spec')
          .where({ hotel_spec_id: specId })
          .update({ [fieldName]: newPianhaoStr })

        // 更新本地数据
        spec[fieldName] = newPianhaoStr

        console.log('✅ [OCR] 偏好已保存:', roomName, '->', specId)
      } catch (e) {
        console.error('❌ [OCR] 保存偏好失败:', e)
        // 静默失败，不影响用户流程
      }
    },

    // 更新偏好字符串
    updatePreferenceString(currentStr, newRoomName) {
      // 解析现有字符串为数组
      let preferences = currentStr
        ? currentStr
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s)
        : []

      // 移除已存在的相同客房名称（去重）
      preferences = preferences.filter((name) => name !== newRoomName)

      // 将新选择添加到最前面（最高优先级）
      preferences.unshift(newRoomName)

      // 重新组合为字符串
      return preferences.join(',')
    },

    // 房型匹配（在选择客房名称后自动触发）
    async matchRoomType(roomName) {
      console.log('🔍 [OCR] 房型匹配:', roomName)

      const preferredSpecId = this.getPreferredSpecId(roomName)

      if (preferredSpecId) {
        // 找到匹配的规格，自动选中
        const spec = this.hotelRoomSpecs.find(
          (s) => s.hotel_spec_id === preferredSpecId
        )
        if (spec) {
          this.formData.spec_id = spec.hotel_spec_id
          this.selectedSpecName = spec.hotel_spec_name
          this.isAutoMatched = true
          console.log('✅ [OCR] 自动选中规格:', spec.hotel_spec_name)
        }
      } else {
        // 未找到匹配，清空选择
        this.formData.spec_id = ''
        this.selectedSpecName = ''
        this.isAutoMatched = false
        console.log('⚠️ [OCR] 未找到匹配的规格')
      }
    },

    // 统一关闭所有下拉菜单
    closeAllDropdowns() {
      console.log('🔍 [OCR] 关闭所有下拉菜单')
      this.showOrdFromSelect = false
      this.showPayTypeSelect = false
      this.showSpecSelect = false
    },

    // 切换规格选择器显示
    toggleSpecSelect() {
      console.log('🔍 [OCR] 切换规格选择器')
      console.log('🔍 [OCR] 当前状态:', this.showSpecSelect)
      console.log('🔍 [OCR] 房间规格数量:', this.hotelRoomSpecs.length)
      
      if (this.hotelRoomSpecs.length === 0) {
        uni.showToast({
          title: '暂无房间规格数据',
          icon: 'none',
          duration: 2000,
        })
        return
      }
      
      const newState = !this.showSpecSelect
      this.closeAllDropdowns()
      this.showSpecSelect = newState
      
      console.log('✅ [OCR] 规格选择器状态:', this.showSpecSelect)
    },

    // 选择规格
    selectSpec(spec) {
      this.formData.spec_id = spec.hotel_spec_id
      this.selectedSpecName = spec.hotel_spec_name
      this.isAutoMatched = false // 用户手动选择，不是自动匹配
      this.showSpecSelect = false

      // 保存偏好
      if (this.formData.room_name) {
        this.saveRoomPreference(this.formData.room_name, spec.hotel_spec_id)
      }

      console.log('✅ [OCR] 已选择规格:', spec.hotel_spec_name)
    },

    // 切换订单来源下拉显示
    toggleOrdFromSelect() {
      console.log('📋 [OCR] 切换订单来源下拉')
      const newState = !this.showOrdFromSelect
      this.closeAllDropdowns()
      this.showOrdFromSelect = newState
      console.log('✅ [OCR] 订单来源下拉状态:', this.showOrdFromSelect)
    },

    // 切换付款方式下拉显示
    togglePayTypeSelect() {
      console.log('📋 [OCR] 切换付款方式下拉')
      const newState = !this.showPayTypeSelect
      this.closeAllDropdowns()
      this.showPayTypeSelect = newState
      console.log('✅ [OCR] 付款方式下拉状态:', this.showPayTypeSelect)
    },

    // 选择订单来源
    selectOrdFrom(item) {
      console.log('📋 [OCR] 点击选择订单来源:', item)
      this.formData.ord_from = item
      this.showOrdFromSelect = false
      console.log('📋 [OCR] 已设置订单来源:', this.formData.ord_from)
    },

    // 选择付款方式
    selectPayType(item) {
      console.log('📋 [OCR] 点击选择付款方式:', item)
      this.formData.ord_pay_type = item
      this.showPayTypeSelect = false
      console.log('📋 [OCR] 已设置付款方式:', this.formData.ord_pay_type)
    },

    // 重置表单
    resetForm() {
      this.uploadedImages = []
      this.ocrResult = null
      this.selectedBlocks = {}
      this.formData = {
        tenant_name: '',
        phone_no: '',
        ord_from: '',
        ord_pay_type: '',
        room_name: '',
        spec_id: '',
        check_in_date: '',
        check_out_date: '',
        daily_prices: {},
      }
      this.calculatedTotalPrice = 0
      this.selectedSpecName = ''
      this.isAutoMatched = false
    },

    // 确认结果
    async confirmResult() {
      // 保存房型偏好
      if (this.formData.room_name && this.formData.spec_id) {
        await this.saveRoomPreference(
          this.formData.room_name,
          this.formData.spec_id
        )
      }

      // 自动查找可用房间（如果选择了房型）
      let selectedRoomId = ''
      if (this.formData.spec_id && this.formData.check_in_date && this.formData.check_out_date) {
        try {
          console.log('📋 [OCR] 开始查找可用房间...')
          
          this.isLoading = true
          this.loadingText = '正在查找可用房间...'

          const { result } = await uniCloud.callFunction({
            name: 'fangtai-manage',
            data: {
              action: 'findAvailableRoomBySpec',
              spec_id: this.formData.spec_id,
              check_in_date: this.formData.check_in_date,
              check_out_date: this.formData.check_out_date,
              hotel_id: this.hotelInfo.hotel_id
            }
          })

          console.log('📋 [OCR] 查找房间结果:', result)

          if (result.code === 0 && result.data && result.data.room_id) {
            // 找到可用房间
            selectedRoomId = result.data.room_id
            console.log('✅ [OCR] 找到可用房间:', selectedRoomId)
          } else if (result.code === 1) {
            // 该房型已订满
            this.isLoading = false
            uni.showModal({
              title: '提示',
              content: result.message || '该房型已订满，暂无可用房间，请选择其他房型',
              showCancel: false
            })
            return
          } else {
            // 其他错误
            console.warn('⚠️ [OCR] 查找房间失败:', result.message)
            this.isLoading = false
            uni.showToast({
              title: result.message || '查找房间失败',
              icon: 'none'
            })
            return
          }

          this.isLoading = false
        } catch (e) {
          console.error('❌ [OCR] 查找房间异常:', e)
          this.isLoading = false
          uni.showToast({
            title: '查找房间失败: ' + (e.message || '未知错误'),
            icon: 'none'
          })
          return
        }
      }

      // 构造订单数据（所有字段都是可选的）
      const orderData = {
        tenant_name: this.formData.tenant_name || '',
        phone_no: this.formData.phone_no || '',
        ord_from: this.formData.ord_from || '',
        ord_pay_type: this.formData.ord_pay_type || '',
        rooms: [
          {
            room_id: selectedRoomId || '', // 新增：自动选择的房间ID
            room_name: this.formData.room_name || '',
            spec_id: this.formData.spec_id || '', // 新增：规格ID
            check_in_date: this.formData.check_in_date || '',
            check_out_date: this.formData.check_out_date || '',
            daily_prices: this.formData.daily_prices || {},
            estimated_dates: this.estimatedDates || [], // 传递估算的日期列表
          },
        ],
      }

      console.log('📋 [OCR] 提交订单数据:', orderData)

      // 发送数据给父组件
      this.$emit('success', orderData)
    },

    // 返回
    goBack() {
      console.log('🔍 [OCR] 关闭 OCR 预览组件')
      
      // 关闭所有下拉菜单
      this.closeAllDropdowns()
      
      if (this.isModal) {
        this.$emit('close')
      } else {
        uni.navigateBack()
      }
      
      console.log('✅ [OCR] OCR 预览组件已关闭')
    },

    // 显示图片示例弹窗
    showExampleImage() {
      console.log('🖼️ [OCR] 显示图片示例，当前Tab:', this.currentTab)
      this.showExampleModal = true
    },

    // 关闭图片示例弹窗
    closeExampleModal() {
      console.log('🖼️ [OCR] 关闭图片示例弹窗')
      this.showExampleModal = false
    },
  },
}
</script>

<style lang="scss" scoped>
.ocr-container {
  width: 100%;
  height: 90vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
  overflow: hidden;
}

.nav-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px; /* 恢复原来的 padding */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  flex-shrink: 0; /* 防止被压缩 */

  .left .title {
    font-size: 28px;
    font-weight: 700;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  }

  .back-btn {
    height: 30px;
    line-height: 30px;
    border: 2px solid rgba(255, 255, 255, 0.5);
    border-radius: 18px;
    padding: 0 12px;
    font-size: 13px;
    font-weight: 600;
    color: white;
    background: transparent;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      background: rgba(255, 255, 255, 0.2);
      border-color: white;
    }
  }
}

/* 主内容包装器 - 包含Tab和内容 */
.main-content-wrapper {
  flex: 1;
  height: 0; /* 配合flex使用，关键！ */
  display: flex;
  flex-direction: column;
  margin: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

/* Tab栏 - 固定在顶部，Windows风格 */
.tab-bar {
  display: flex;
  background: #f5f7fa; /* 浅灰色背景 */
  border-bottom: 1px solid #e8e8e8; /* 添加底部边框 */
  padding: 0;
  margin: 0;
  flex-shrink: 0; /* 防止被压缩 */

  .tab-item {
    padding: 14px 32px;
    cursor: pointer;
    transition: all 0.3s;
    font-size: 15px;
    color: #999;
    white-space: nowrap;
    border-bottom: 3px solid transparent;
    margin-bottom: -1px; /* 覆盖底部边框 */
    position: relative;
    background: transparent;
    font-weight: 400;
    border-radius: 8px 8px 0 0; /* 顶部圆角 */

    &.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); /* 渐变背景 */
      color: white; /* 白色文字 */
      font-weight: 700; /* 加粗 */
      border-bottom-color: transparent; /* 去掉下划线 */
      box-shadow: 0 -4px 12px rgba(102, 126, 234, 0.3); /* 强烈阴影 */
      transform: translateY(-2px); /* 向上移动 */
    }

    &:hover:not(.active) {
      background: rgba(102, 126, 234, 0.1);
      color: #667eea;
    }
  }
}

/* 可滚动的内容区域 */
.main-content {
  flex: 1;
  height: 0; /* 配合flex使用 */
  overflow-y: scroll !important; /* 始终显示滚动条 */
  overflow-x: hidden; /* 隐藏水平滚动条 */
  padding: 0 20px 20px 0;

  /* WebKit浏览器滚动条样式 - 参考 op-order.vue */
  &::-webkit-scrollbar {
    width: 10px;
    background-color: rgba(0, 0, 0, 0.03);
  }

  &::-webkit-scrollbar-track {
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    border-radius: 5px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(135deg, #adb5bd 0%, #6c757d 100%);
    border-radius: 5px;

    &:hover {
      background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
    }
  }

  /* Firefox浏览器滚动条样式 */
  scrollbar-width: thin;
  scrollbar-color: #6c757d #f8f9fa;
}

/* Tab内容区域 - 不同背景色 */
.tab-content {
  min-height: 100%;
  padding: 10px 20px 20px 10px; /* 上10px 右20px 下20px 左10px */
  border-radius: 0;
  transition: background 0.3s ease;
  
  /* 携程Tab - 淡蓝色背景 */
  &.ctrip-tab {
    background: linear-gradient(135deg, #f0f5ff 0%, #e6f0ff 50%, #f5f9ff 100%); /* 淡蓝色渐变 */
    
    .upload-section {
      background: rgba(102, 126, 234, 0.03);
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
      
      .upload-btn.primary {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
        &:hover {
          box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3) !important;
        }
      }
      
      .quick-tip {
        background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);
        border-left-color: #667eea;
      }
      
      .recognize-btn {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        &:hover {
          box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
        }
      }
    }
    
    .result-card {
      background: white;
      border: 1px solid rgba(102, 126, 234, 0.15);
      
      .group-title {
        color: #667eea;
      }
      
      .content-block {
        &:hover {
          border-color: #667eea;
          background: #f0f3ff;
        }
        
        &.selected {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-color: #667eea;
        }
      }
      
      .total-price-row {
        background: linear-gradient(135deg, #f0f3ff 0%, #fef0ff 100%);
        .total-value {
          color: #667eea;
        }
      }
      
      .action-btn.confirm {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        &:hover {
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
      }
    }
  }
  
  /* 美团Tab - 淡黄色背景 */
  &.meituan-tab {
    background: linear-gradient(135deg, #fffbf0 0%, #fff8e6 50%, #fffef5 100%); /* 淡黄色渐变 */
    
    .upload-section {
      background: rgba(255, 152, 0, 0.03);
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
      
      .upload-btn.primary {
        background: linear-gradient(135deg, #ff9800 0%, #ff6f00 100%);
        &:hover {
          box-shadow: 0 2px 8px rgba(255, 152, 0, 0.3);
        }
      }
      
      .quick-tip {
        background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%);
        border-left-color: #ff9800;
      }
      
      .recognize-btn {
        background: linear-gradient(135deg, #ff9800 0%, #ff6f00 100%);
        &:hover {
          box-shadow: 0 2px 8px rgba(255, 152, 0, 0.3);
        }
      }
    }
    
    .result-card {
      background: white;
      border: 1px solid rgba(255, 152, 0, 0.15);
      
      .group-title {
        color: #ff9800;
      }
      
      .content-block {
        &:hover {
          border-color: #ff9800;
          background: #fff8e1;
        }
        
        &.selected {
          background: linear-gradient(135deg, #ff9800 0%, #ff6f00 100%);
          border-color: #ff9800;
        }
      }
      
      .total-price-row {
        background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%);
        .total-value {
          color: #ff9800;
        }
      }
      
      .action-btn.confirm {
        background: linear-gradient(135deg, #ff9800 0%, #ff6f00 100%);
        &:hover {
          box-shadow: 0 4px 12px rgba(255, 152, 0, 0.4);
        }
      }
    }
  }
}

.page-loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000; /* 全局加载层级：10000+ 范围 */

  .loading-container {
    background: white;
    padding: 30px;
    border-radius: 12px;
    text-align: center;

    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 15px;
    }

    .loading-text {
      font-size: 14px;
      color: #666;
    }
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.tab-content {
  .upload-section {
    margin-bottom: 20px;
    padding: 0;

    .upload-buttons-row {
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      gap: 15px !important;
      margin-bottom: 20px;
      padding: 5px 0 10px 10px !important; /* 上5px 右0 下10px 左10px - 更贴近tab */
      width: 100%;
      flex-wrap: nowrap;

      .upload-btn {
        height: 36px;
        padding: 0 16px;
        min-width: 150px;
        border-radius: 4px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        border: none;
        white-space: nowrap;
        flex-shrink: 0;
        margin: 0 !important;
        
        &::after {
          border: none;
        }

        &.primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;

          &:hover {
            opacity: 0.9;
            box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
          }
        }

        &.secondary {
          background: #f5f7fa;
          color: #666;
          border: 1px solid #e1e5e9;

          &:hover {
            background: #e8ecf0;
            border-color: #667eea;
          }
        }
      }

      .quick-tip {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        background: rgba(255, 255, 255, 0.6); /* 半透明白色背景 */
        border-radius: 6px;
        border: 1px dashed #999; /* 虚线边框 */
        margin: 0 !important;
        flex-shrink: 0;
        box-shadow: none; /* 去掉阴影 */

        .tip-icon {
          font-size: 16px;
          opacity: 0.8;
        }

        .tip-text {
          font-size: 12px;
          color: #666; /* 更浅的文字颜色 */
          line-height: 1.5;
          font-style: italic; /* 斜体 */

          kbd {
            display: inline-block;
            padding: 2px 6px;
            background: #f5f5f5;
            border: 1px solid #ddd;
            border-radius: 3px;
            box-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
            font-family: 'Courier New', monospace;
            font-size: 11px;
            font-weight: 600;
            color: #555;
            margin: 0 2px;
            font-style: normal; /* kbd不要斜体 */
          }
        }
      }
    }

    .image-preview-list {
      display: flex;
      gap: 15px;
      flex-wrap: wrap;
      margin-bottom: 20px;
      padding: 0 20px;

      .image-preview-item {
        position: relative;
        width: 150px;
        height: 150px;
        border-radius: 8px;
        overflow: hidden;
        border: 2px solid #e1e5e9;

        .preview-image {
          width: 100%;
          height: 100%;
        }

        .remove-btn {
          position: absolute;
          top: 5px;
          right: 5px;
          width: 25px;
          height: 25px;
          background: rgba(0, 0, 0, 0.6);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 18px;

          &:hover {
            background: rgba(255, 0, 0, 0.8);
          }
        }
      }
    }

    .recognize-btn {
      width: auto;
      min-width: 150px;
      height: 36px;
      padding: 0 16px;
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 500;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
      margin: 0 0 20px 20px;

      &:hover {
        opacity: 0.9;
        box-shadow: 0 2px 8px rgba(245, 87, 108, 0.3);
      }
    }
  }

  .result-section {
    .result-card {
      background: white;
      border-radius: 12px;
      padding: 30px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

      .result-title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
        margin-bottom: 20px;
      }

      .info-group {
        margin-bottom: 25px;

        .group-title {
          font-size: 16px;
          font-weight: 600;
          color: #667eea;
          margin-bottom: 15px;
          padding-bottom: 8px;
          border-bottom: 2px solid #f5f7fa;
        }

        .info-row {
          display: flex;
          align-items: center;
          margin-bottom: 12px;

          .label {
            width: 100px;
            font-size: 14px;
            color: #666;
          }

          .input {
            flex: 1;
            height: 40px;
            border: 1px solid #e1e5e9;
            border-radius: 6px;
            padding: 0 12px;
            font-size: 14px;

            &:disabled {
              background: #f5f7fa;
              color: #999;
            }
          }

          .daily-prices {
            flex: 1;
            display: flex;
            flex-wrap: wrap;
            gap: 10px;

            .price-item {
              display: flex;
              align-items: center;
              gap: 8px;
              padding: 8px 12px;
              background: #f5f7fa;
              border-radius: 6px;

              .date {
                font-size: 13px;
                color: #666;
              }

              .price {
                font-size: 14px;
                font-weight: 600;
                color: #667eea;
              }
            }
          }
        }

        .room-item {
          background: #f9fafb;
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 15px;

          .room-header {
            font-size: 15px;
            font-weight: 600;
            color: #333;
            margin-bottom: 12px;
          }
        }
      }

      // 字段行 - 让多个字段在同一行显示
      .field-row {
        display: flex;
        gap: 30px;
        margin-bottom: 20px;
        
        .field-section {
          flex: 0 0 auto;
          margin-bottom: 0;
          
          &.select-wrapper {
            .custom-select {
              width: 300px;
            }
          }
        }
      }

      // 内容块样式
      .field-section {
        margin-bottom: 20px;
        display: flex;
        align-items: flex-start;
        gap: 15px;

        .field-label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: #333;
          min-width: 100px;
          padding-top: 10px;
          flex-shrink: 0;
        }

        .field-label-red {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: #f5576c;
          min-width: 120px;
          padding-top: 10px;
          flex-shrink: 0;
        }

        .field-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        // 选择器包装器 - 必须有 position: relative
        &.select-wrapper {
          position: relative;
          z-index: 10;
          flex-direction: column;
          align-items: flex-start;

          .field-label {
            padding-top: 0;
          }

          // 当下拉列表展开时，提升 z-index
          &:has(.select-dropdown) {
            z-index: 9600;
          }
        }

        // 规格选择器内联样式 - label 和 combobox 在同一行
        &.spec-selector-inline {
          position: relative;
          z-index: 10;
          flex-direction: row;
          align-items: center;
          gap: 15px;

          .field-label-red {
            padding-top: 0;
          }

          .spec-select-wrapper {
            position: relative;
            flex: 0 0 auto;
            z-index: 10;
          }

          .custom-select {
            position: relative;
            
            .spec-count {
              margin-left: 5px;
              font-size: 12px;
              color: #999;
            }
          }

          .select-dropdown-spec {
            position: absolute;
            top: calc(100% + 4px);
            left: 0;
            min-width: 400px;
            max-height: 300px;
            overflow-y: auto;
            background: white;
            border: 1px solid #e1e5e9;
            border-radius: 6px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
            z-index: 9500 !important; /* 模态弹窗内下拉菜单层级：9500 */

            .select-option {
              padding: 10px 12px;
              font-size: 14px;
              color: #333;
              cursor: pointer;
              transition: all 0.2s;
              user-select: none;

              &:hover {
                background: #f5f7fa;
              }

              &.active {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                font-weight: 600;
              }

              &:not(:last-child) {
                border-bottom: 1px solid #f5f7fa;
              }
            }
          }

          // 当下拉列表展开时，提升 z-index
          &:has(.select-dropdown-spec) {
            z-index: 9600 !important;
          }
        }

        // 自定义选择器样式
        .custom-select {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 300px;
          height: 40px;
          border: 1px solid #e1e5e9;
          border-radius: 6px;
          padding: 0 12px;
          background: white;
          cursor: pointer;
          transition: all 0.3s;
          user-select: none;

          &:hover {
            border-color: #667eea;
          }

          .select-text {
            flex: 1;
            font-size: 14px;
            color: #333;

            .auto-match-tag {
              display: inline-block;
              margin-left: 8px;
              padding: 2px 8px;
              background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
              color: white;
              font-size: 12px;
              font-weight: 600;
              border-radius: 4px;
            }
          }

          .select-arrow {
            font-size: 12px;
            color: #999;
            margin-left: 8px;
          }
        }

        .spec-loading-hint {
          padding: 10px 12px;
          font-size: 13px;
          color: #999;
          text-align: center;
          background: #f5f7fa;
          border-radius: 6px;
        }

        .select-dropdown {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          right: 0;
          max-height: 300px;
          overflow-y: auto;
          background: white;
          border: 1px solid #e1e5e9;
          border-radius: 6px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
          z-index: 9500 !important; /* 模态弹窗内下拉菜单层级：9500 */

          .select-option {
            padding: 10px 12px;
            font-size: 14px;
            color: #333;
            cursor: pointer;
            transition: all 0.2s;
            user-select: none;

            &:hover {
              background: #f5f7fa;
            }

            &.active {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              font-weight: 600;
            }

            &:not(:last-child) {
              border-bottom: 1px solid #f5f7fa;
            }
          }
        }

        .input {
          width: 300px;
          height: 40px;
          border: 1px solid #e1e5e9;
          border-radius: 6px;
          padding: 0 12px;
          font-size: 14px;

          &:disabled {
            background: #f5f7fa;
            color: #999;
          }
        }

        .content-blocks {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;

          .content-block {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 10px 16px;
            background: #f5f7fa;
            border: 2px solid #e1e5e9;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s;
            min-width: 120px;

            &:hover {
              border-color: #667eea;
              background: #f0f3ff;
            }

            &.selected {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              border-color: #667eea;
              color: white;

              .block-value {
                color: white;
              }

              .block-confidence {
                color: rgba(255, 255, 255, 0.8);
              }
            }

            .block-value {
              font-size: 14px;
              font-weight: 600;
              color: #333;
              margin-bottom: 4px;
            }

            .block-confidence {
              font-size: 12px;
              color: #999;
            }
          }
        }
      }

      // 每日价格显示
      .daily-prices-display {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 15px;

        .price-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: #f5f7fa;
          border-radius: 6px;
          position: relative;

          &.estimated {
            background: linear-gradient(135deg, #fff3cd 0%, #ffe5b4 100%);
            border: 1px solid #ffc107;
          }

          .date {
            font-size: 13px;
            color: #666;
            min-width: 80px;
          }

          .price-input {
            width: 80px;
            height: 32px;
            border: 1px solid #e1e5e9;
            border-radius: 4px;
            padding: 0 8px;
            font-size: 14px;
            text-align: right;
          }

          .warning-icon {
            font-size: 16px;
            color: #ff9800;
          }
        }
      }

      .total-price-row {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding: 12px 16px;
        background: linear-gradient(135deg, #f0f3ff 0%, #fef0ff 100%);
        border-radius: 8px;

        .total-label {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          margin-right: 10px;
        }

        .total-value {
          font-size: 20px;
          font-weight: 700;
          color: #667eea;
        }
      }

      .ai-warning-tip {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 15px 20px;
        margin-top: 20px;
        background: linear-gradient(135deg, #fff3cd 0%, #ffe5b4 100%);
        border-left: 4px solid #ff9800;
        border-radius: 8px;

        .warning-icon {
          font-size: 20px;
          flex-shrink: 0;
        }

        .warning-text {
          font-size: 14px;
          color: #856404;
          line-height: 1.6;
          font-weight: 500;
        }
      }

      .action-buttons {
        display: flex;
        gap: 15px;
        margin-top: 20px;

        .action-btn {
          width: 160px; // 固定宽度，不使用 flex: 1
          height: 50px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          border: none;

          &.cancel {
            background: #f5f7fa;
            color: #666;
            border: 2px solid #e1e5e9;

            &:hover {
              background: #e8ecf0;
            }
          }

          &.confirm {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;

            &:hover {
              transform: translateY(-2px);
              box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
            }
          }
        }
      }
    }
  }

  .empty-state {
    text-align: center;
    padding: 80px 20px;

    .empty-icon {
      font-size: 64px;
      display: block;
      margin-bottom: 20px;
    }

    .empty-text {
      font-size: 16px;
      color: #999;
    }
  }
}

/* 图片示例按钮样式 */
.upload-btn.example {
  background: linear-gradient(135deg, #17a2b8 0%, #138496 100%) !important;
  color: white !important;
  border: none !important;
  
  &:hover {
    background: linear-gradient(135deg, #138496 0%, #117a8b 100%) !important;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(23, 162, 184, 0.4);
  }
}

/* 图片示例弹窗样式 */
.example-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.example-modal-content {
  background: white;
  border-radius: 16px;
  max-width: 90vw;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(20px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
}

.example-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.example-modal-title {
  font-size: 18px;
  font-weight: 600;
}

.example-modal-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.2s;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
}

.example-modal-body {
  padding: 20px;
  overflow-y: auto;
  max-height: calc(90vh - 80px);
}

.example-image {
  width: 100%;
  max-width: 600px;
  display: block;
  margin: 0 auto;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.example-tip {
  margin-top: 16px;
  padding: 12px 16px;
  background: linear-gradient(135deg, #e8f4fd 0%, #f0e8fd 100%);
  border-radius: 8px;
  text-align: center;
  
  text {
    font-size: 14px;
    color: #666;
    line-height: 1.6;
  }
}
</style>
