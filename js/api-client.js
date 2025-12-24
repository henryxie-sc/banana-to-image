/**
 * Nano Banana Pro API 客户端
 * 封装图像生成 API 的调用
 */

const API_BASE_URL = "https://api.kie.ai/api/v1/jobs";
const POLL_INTERVAL = 2500; // 轮询间隔 2.5 秒
const MAX_POLL_ATTEMPTS = 120; // 最大轮询次数 (约 5 分钟)

/**
 * Nano Banana Pro API 客户端类
 */
class NanoBananaClient {
    /**
     * 构造函数
     * @param {string} apiKey - API 密钥
     */
    constructor(apiKey) {
        this.apiKey = apiKey;
    }

    /**
     * 创建生成任务
     * @param {string} prompt - 绘图提示词
     * @param {object} options - 可选参数
     * @param {string} options.aspectRatio - 图片比例 (默认 "3:4")
     * @param {string} options.resolution - 分辨率 (默认 "2K")
     * @param {string} options.outputFormat - 输出格式 (默认 "png")
     * @returns {Promise<{taskId: string}>} 任务 ID
     */
    async createTask(prompt, options = {}) {
        const {
            aspectRatio = "3:4",
            resolution = "2K",
            outputFormat = "png"
        } = options;

        const payload = {
            model: "nano-banana-pro",
            input: {
                prompt: prompt,
                image_input: [],
                aspect_ratio: aspectRatio,
                resolution: resolution,
                output_format: outputFormat
            }
        };

        try {
            const response = await fetch(`${API_BASE_URL}/createTask`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (data.code === 200) {
                return { taskId: data.data.taskId };
            } else {
                throw new Error(`创建任务失败: ${data.msg}`);
            }
        } catch (error) {
            throw new Error(`API 请求失败: ${error.message}`);
        }
    }

    /**
     * 查询任务状态
     * @param {string} taskId - 任务 ID
     * @returns {Promise<object>} 任务状态信息
     */
    async getTaskStatus(taskId) {
        try {
            const response = await fetch(`${API_BASE_URL}/recordInfo?taskId=${taskId}`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${this.apiKey}`
                }
            });

            const data = await response.json();

            if (data.code === 200) {
                return {
                    taskId: data.data.taskId,
                    state: data.data.state,
                    resultJson: data.data.resultJson,
                    failCode: data.data.failCode,
                    failMsg: data.data.failMsg,
                    param: data.data.param
                };
            } else {
                throw new Error(`查询任务状态失败: ${data.msg}`);
            }
        } catch (error) {
            throw new Error(`API 请求失败: ${error.message}`);
        }
    }

    /**
     * 等待任务完成并返回结果
     * @param {string} taskId - 任务 ID
     * @param {function} onProgress - 进度回调函数
     * @returns {Promise<string>} 图片 URL
     */
    async waitForResult(taskId, onProgress = null) {
        let attempts = 0;

        while (attempts < MAX_POLL_ATTEMPTS) {
            const status = await this.getTaskStatus(taskId);

            if (onProgress) {
                onProgress(status.state, attempts);
            }

            if (status.state === "success") {
                // 解析结果获取图片 URL
                const resultJson = JSON.parse(status.resultJson);
                if (resultJson.resultUrls && resultJson.resultUrls.length > 0) {
                    return resultJson.resultUrls[0];
                } else {
                    throw new Error("任务成功但未返回图片 URL");
                }
            } else if (status.state === "fail") {
                throw new Error(`生成失败: ${status.failMsg || status.failCode || "未知错误"}`);
            }

            // waiting 状态，继续轮询
            attempts++;
            await this._sleep(POLL_INTERVAL);
        }

        throw new Error("任务超时，请稍后重试");
    }

    /**
     * 延迟函数
     * @param {number} ms - 延迟毫秒数
     * @returns {Promise<void>}
     * @private
     */
    _sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

/**
 * 根据错误代码获取用户友好的错误信息
 * @param {string} errorCode - 错误代码
 * @returns {string} 错误信息
 */
function getErrorMessage(errorCode) {
    const errorMessages = {
        "400": "请求参数无效",
        "401": "API Key 认证失败，请检查设置",
        "402": "账户余额不足",
        "404": "资源未找到",
        "422": "参数验证失败",
        "429": "请求频率过高，请稍后重试",
        "500": "服务器错误，请稍后重试"
    };

    return errorMessages[errorCode] || "未知错误";
}
