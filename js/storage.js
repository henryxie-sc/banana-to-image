/**
 * 历史记录管理模块
 * 使用 localStorage 存储生成历史
 */

const STORAGE_KEY = "kids_poster_history";
const API_KEY_STORAGE_KEY = "nano_banana_api_key";

/**
 * 保存 API Key
 * @param {string} apiKey - API 密钥
 */
function saveApiKey(apiKey) {
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
}

/**
 * 获取 API Key
 * @returns {string|null} API 密钥
 */
function getApiKey() {
    return localStorage.getItem(API_KEY_STORAGE_KEY);
}

/**
 * 清除 API Key
 */
function clearApiKey() {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
}

/**
 * 保存生成记录
 * @param {object} record - 生成记录
 * @param {string} record.theme - 主题
 * @param {string} record.title - 标题
 * @param {string} record.prompt - 提示词
 * @param {string} record.imageUrl - 图片 URL
 * @param {string} record.status - 状态 (success/fail)
 * @param {string} record.params - 参数 JSON 字符串
 * @returns {object} 保存后的记录（包含 id 和 createdAt）
 */
function saveRecord(record) {
    const history = getHistory();

    const newRecord = {
        id: Date.now().toString(),
        theme: record.theme,
        title: record.title,
        prompt: record.prompt,
        imageUrl: record.imageUrl,
        status: record.status || "success",
        params: record.params || "{}",
        createdAt: new Date().toISOString(),
        errorMessage: record.errorMessage || null
    };

    // 将新记录添加到数组开头
    history.unshift(newRecord);

    // 限制历史记录数量（最多保存 50 条）
    if (history.length > 50) {
        history.splice(50);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));

    return newRecord;
}

/**
 * 获取所有历史记录
 * @returns {Array<object>} 历史记录数组
 */
function getHistory() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error("解析历史记录失败:", e);
            return [];
        }
    }
    return [];
}

/**
 * 根据 ID 获取单条记录
 * @param {string} id - 记录 ID
 * @returns {object|null} 记录对象，不存在则返回 null
 */
function getRecordById(id) {
    const history = getHistory();
    return history.find(record => record.id === id) || null;
}

/**
 * 删除单条记录
 * @param {string} id - 记录 ID
 * @returns {boolean} 是否删除成功
 */
function deleteRecord(id) {
    const history = getHistory();
    const filtered = history.filter(record => record.id !== id);

    if (filtered.length === history.length) {
        return false; // 没有找到要删除的记录
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
}

/**
 * 清空所有历史记录
 */
function clearHistory() {
    localStorage.removeItem(STORAGE_KEY);
}

/**
 * 获取历史记录数量
 * @returns {number} 记录数量
 */
function getHistoryCount() {
    return getHistory().length;
}

/**
 * 格式化日期时间
 * @param {string} isoString - ISO 格式的时间字符串
 * @returns {string} 格式化后的日期时间
 */
function formatDateTime(isoString) {
    const date = new Date(isoString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 下载图片 - 使用兼容的方式处理跨域图片
 * @param {string} url - 图片 URL
 * @param {string} filename - 文件名
 */
async function downloadImage(url, filename) {
    // 方案1: 尝试使用 fetch 下载（适用于支持 CORS 的图片）
    try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) throw new Error('Network response was not ok');
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        window.URL.revokeObjectURL(blobUrl);
        return;
    } catch (fetchError) {
        console.log('fetch 下载失败，尝试其他方式:', fetchError.message);
    }

    // 方案2: 直接打开新窗口显示图片（兼容 file:// 协议）
    // 在新窗口中用户可以右键保存图片
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    // 添加提示信息
    const notification = showDownloadNotification(url);

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

/**
 * 显示下载提示信息
 * @param {string} url - 图片 URL
 * @returns {object} 通知元素引用
 */
function showDownloadNotification(url) {
    // 移除旧通知
    const oldNotification = document.getElementById('download-notification');
    if (oldNotification) {
        oldNotification.remove();
    }

    // 创建新通知
    const notification = document.createElement('div');
    notification.id = 'download-notification';
    notification.innerHTML = `
        <div class="download-notification-content">
            <p>图片已在新窗口打开，请右键点击图片选择「图片另存为」下载</p>
            <p class="download-url">${escapeHtml(url)}</p>
            <button class="btn btn-small btn-secondary" onclick="this.closest('#download-notification').remove()">关闭</button>
        </div>
    `;

    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        max-width: 400px;
    `;

    document.body.appendChild(notification);

    // 5秒后自动关闭
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 8000);

    return notification;
}

/**
 * HTML 转义
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 将 downloadImage 函数挂载到全局 window 对象
// 这样可以在 onclick 等内联事件中使用
window.downloadImage = downloadImage;
