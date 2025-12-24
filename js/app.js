/**
 * 儿童识字小报生成器 - 主应用逻辑
 */

// 全局状态
let currentPrompt = "";
let isGenerating = false;
let apiClient = null;

// DOM 元素引用
const elements = {};

/**
 * 应用初始化
 */
function init() {
    // 获取 DOM 元素
    cacheElements();

    // 初始化 API 客户端
    initApiClient();

    // 绑定事件监听器
    bindEvents();

    // 加载历史记录
    loadHistory();

    // 检查 API Key
    checkApiKey();
}

/**
 * 缓存 DOM 元素
 */
function cacheElements() {
    elements.themeInput = document.getElementById('themeInput');
    elements.titleInput = document.getElementById('titleInput');
    elements.generatePromptBtn = document.getElementById('generatePromptBtn');
    elements.promptTextarea = document.getElementById('promptTextarea');
    elements.promptCharCount = document.getElementById('promptCharCount');
    elements.aspectRatio = document.getElementById('aspectRatio');
    elements.resolution = document.getElementById('resolution');
    elements.outputFormat = document.getElementById('outputFormat');
    elements.generateImageBtn = document.getElementById('generateImageBtn');
    elements.resultSection = document.getElementById('resultSection');
    elements.progressContainer = document.getElementById('progressContainer');
    elements.progressFill = document.getElementById('progressFill');
    elements.progressText = document.getElementById('progressText');
    elements.imagePreview = document.getElementById('imagePreview');
    elements.resultImage = document.getElementById('resultImage');
    elements.downloadBtn = document.getElementById('downloadBtn');
    elements.newGenerationBtn = document.getElementById('newGenerationBtn');
    elements.errorContainer = document.getElementById('errorContainer');
    elements.errorText = document.getElementById('errorText');
    elements.historyList = document.getElementById('historyList');
    elements.clearHistoryBtn = document.getElementById('clearHistoryBtn');
    elements.settingsBtn = document.getElementById('settingsBtn');
    elements.settingsModal = document.getElementById('settingsModal');
    elements.closeModalBtn = document.getElementById('closeModalBtn');
    elements.apiKeyInput = document.getElementById('apiKeyInput');
    elements.saveSettingsBtn = document.getElementById('saveSettingsBtn');
}

/**
 * 初始化 API 客户端
 */
function initApiClient() {
    const apiKey = getApiKey();
    if (apiKey) {
        apiClient = new NanoBananaClient(apiKey);
    }
}

/**
 * 检查 API Key
 */
function checkApiKey() {
    const apiKey = getApiKey();
    if (!apiKey) {
        showSettingsModal();
    }
}

/**
 * 绑定事件监听器
 */
function bindEvents() {
    // 生成提示词
    elements.generatePromptBtn.addEventListener('click', handleGeneratePrompt);

    // 提示词字数统计
    elements.promptTextarea.addEventListener('input', handlePromptInput);

    // 生成图片
    elements.generateImageBtn.addEventListener('click', handleGenerateImage);

    // 下载图片
    elements.downloadBtn.addEventListener('click', handleDownloadImage);

    // 重新生成
    elements.newGenerationBtn.addEventListener('click', handleNewGeneration);

    // 清空历史
    elements.clearHistoryBtn.addEventListener('click', handleClearHistory);

    // 设置相关
    elements.settingsBtn.addEventListener('click', showSettingsModal);
    elements.closeModalBtn.addEventListener('click', hideSettingsModal);
    elements.saveSettingsBtn.addEventListener('click', handleSaveSettings);

    // 点击模态框外部关闭
    elements.settingsModal.addEventListener('click', (e) => {
        if (e.target === elements.settingsModal) {
            hideSettingsModal();
        }
    });
}

/**
 * 处理生成提示词
 */
function handleGeneratePrompt() {
    const theme = elements.themeInput.value.trim();
    const title = elements.titleInput.value.trim();

    if (!theme || !title) {
        showError("请输入主题和标题");
        return;
    }

    // 生成提示词
    currentPrompt = generatePrompt(theme, title);
    elements.promptTextarea.value = currentPrompt;
    updatePromptCharCount();

    // 启用生成按钮
    elements.generateImageBtn.disabled = false;

    // 隐藏结果区
    hideResultSection();
}

/**
 * 处理提示词输入
 */
function handlePromptInput() {
    currentPrompt = elements.promptTextarea.value;
    updatePromptCharCount();

    // 如果有内容，启用生成按钮
    elements.generateImageBtn.disabled = !currentPrompt.trim();
}

/**
 * 更新提示词字数统计
 */
function updatePromptCharCount() {
    const count = currentPrompt.length;
    elements.promptCharCount.textContent = `${count} / 10000`;
}

/**
 * 处理生成图片
 */
async function handleGenerateImage() {
    if (isGenerating) return;

    const apiKey = getApiKey();
    if (!apiKey) {
        showSettingsModal();
        return;
    }

    // 确保提示词不为空
    const prompt = elements.promptTextarea.value.trim();
    if (!prompt) {
        showError("请先生成提示词");
        return;
    }

    isGenerating = true;
    updateGenerateButtonState();

    try {
        // 显示进度
        showProgress();
        updateProgressText("正在创建任务...");

        // 创建 API 客户端
        apiClient = new NanoBananaClient(apiKey);

        // 创建任务
        const { taskId } = await apiClient.createTask(prompt, {
            aspectRatio: elements.aspectRatio.value,
            resolution: elements.resolution.value,
            outputFormat: elements.outputFormat.value
        });

        // 等待结果
        updateProgressText("正在生成图片，请稍候...");
        const imageUrl = await apiClient.waitForResult(taskId, (state, attempts) => {
            // 进度回调
            const progress = Math.min((attempts / 40) * 100, 90);
            updateProgress(progress);
        });

        // 显示结果
        updateProgress(100);
        showImageResult(imageUrl);

        // 保存到历史记录
        saveRecord({
            theme: elements.themeInput.value.trim(),
            title: elements.titleInput.value.trim(),
            prompt: prompt,
            imageUrl: imageUrl,
            status: "success",
            params: JSON.stringify({
                aspectRatio: elements.aspectRatio.value,
                resolution: elements.resolution.value,
                outputFormat: elements.outputFormat.value
            })
        });

        // 刷新历史记录
        loadHistory();

    } catch (error) {
        console.error("生成失败:", error);
        showError(error.message);

        // 保存失败记录
        saveRecord({
            theme: elements.themeInput.value.trim(),
            title: elements.titleInput.value.trim(),
            prompt: prompt,
            imageUrl: null,
            status: "fail",
            params: JSON.stringify({
                aspectRatio: elements.aspectRatio.value,
                resolution: elements.resolution.value,
                outputFormat: elements.outputFormat.value
            }),
            errorMessage: error.message
        });

        loadHistory();
    } finally {
        isGenerating = false;
        updateGenerateButtonState();
    }
}

/**
 * 处理下载图片
 */
function handleDownloadImage() {
    const imageUrl = elements.resultImage.src;
    const filename = `识字小报_${elements.titleInput.value.trim()}_${Date.now()}.png`;
    downloadImage(imageUrl, filename);
}

/**
 * 处理重新生成
 */
function handleNewGeneration() {
    hideResultSection();
    elements.themeInput.value = "";
    elements.titleInput.value = "";
    elements.promptTextarea.value = "";
    currentPrompt = "";
    updatePromptCharCount();
    elements.generateImageBtn.disabled = true;
}

/**
 * 处理清空历史
 */
function handleClearHistory() {
    if (confirm("确定要清空所有历史记录吗？")) {
        clearHistory();
        loadHistory();
    }
}

/**
 * 处理保存设置
 */
function handleSaveSettings() {
    const apiKey = elements.apiKeyInput.value.trim();
    if (!apiKey) {
        alert("请输入 API Key");
        return;
    }

    saveApiKey(apiKey);
    initApiClient();
    hideSettingsModal();
}

/**
 * 加载历史记录
 */
function loadHistory() {
    const history = getHistory();

    if (history.length === 0) {
        elements.historyList.innerHTML = '<p class="empty-hint">暂无历史记录</p>';
        return;
    }

    elements.historyList.innerHTML = history.map(record => {
        const isSuccess = record.status === "success";
        const dateStr = formatDateTime(record.createdAt);

        return `
            <div class="history-item ${isSuccess ? '' : 'failed'}" data-id="${record.id}">
                <div class="history-info">
                    <span class="history-theme">${escapeHtml(record.theme)}</span>
                    <span class="history-title">${escapeHtml(record.title)}</span>
                    <span class="history-date">${dateStr}</span>
                </div>
                <div class="history-actions">
                    ${isSuccess ? `
                        <button class="btn-small btn-download" data-url="${escapeHtml(record.imageUrl)}" data-title="${escapeHtml(record.title)}">下载</button>
                    ` : `
                        <span class="error-badge">失败</span>
                    `}
                    <button class="btn-small btn-delete" data-id="${record.id}">删除</button>
                </div>
            </div>
        `;
    }).join('');

    // 绑定历史记录按钮事件
    bindHistoryEvents();
}

/**
 * 绑定历史记录事件
 */
function bindHistoryEvents() {
    // 下载按钮
    document.querySelectorAll('.history-item .btn-download').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const url = e.target.dataset.url;
            const title = e.target.dataset.title;
            const filename = `识字小报_${title}_${Date.now()}.png`;
            downloadImage(url, filename);
        });
    });

    // 删除按钮
    document.querySelectorAll('.history-item .btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            if (confirm("确定要删除这条记录吗？")) {
                deleteRecord(id);
                loadHistory();
            }
        });
    });
}

/**
 * 显示设置模态框
 */
function showSettingsModal() {
    const apiKey = getApiKey();
    if (apiKey) {
        elements.apiKeyInput.value = apiKey;
    }
    elements.settingsModal.style.display = "flex";
}

/**
 * 隐藏设置模态框
 */
function hideSettingsModal() {
    elements.settingsModal.style.display = "none";
}

/**
 * 显示进度
 */
function showProgress() {
    elements.resultSection.style.display = "block";
    elements.progressContainer.style.display = "block";
    elements.imagePreview.style.display = "none";
    elements.errorContainer.style.display = "none";
    updateProgress(0);
}

/**
 * 更新进度
 */
function updateProgress(percent) {
    elements.progressFill.style.width = `${percent}%`;
}

/**
 * 更新进度文本
 */
function updateProgressText(text) {
    elements.progressText.textContent = text;
}

/**
 * 显示图片结果
 * 使用 iframe 显示图片，比 img 标签更兼容跨域内容
 */
function showImageResult(imageUrl) {
    elements.progressContainer.style.display = "none";
    elements.imagePreview.style.display = "block";
    elements.errorContainer.style.display = "none";

    // 直接设置 iframe 的 src
    elements.resultImage.src = imageUrl;
    console.log("正在加载图片:", imageUrl);
}

/**
 * 显示错误
 */
function showError(message) {
    elements.resultSection.style.display = "block";
    elements.progressContainer.style.display = "none";
    elements.imagePreview.style.display = "none";
    elements.errorContainer.style.display = "block";
    elements.errorText.textContent = message;
}

/**
 * 隐藏结果区
 */
function hideResultSection() {
    elements.resultSection.style.display = "none";
}

/**
 * 更新生成按钮状态
 */
function updateGenerateButtonState() {
    if (isGenerating) {
        elements.generateImageBtn.disabled = true;
        elements.generateImageBtn.textContent = "生成中...";
    } else {
        elements.generateImageBtn.textContent = "生成图片";
    }
}

/**
 * HTML 转义
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
