/**
 * Ollama 客户端库
 * 提供与本地 Ollama 服务交互的接口
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.join(__dirname, '../config/ollama.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

class OllamaClient {
  constructor(options = {}) {
    this.baseUrl = options.baseUrl || config.config.baseUrl;
    this.timeout = options.timeout || config.config.timeout;
    this.retries = options.retries || config.config.retries;
    this.defaultModel = options.defaultModel || config.config.defaultModel;
    this.fallbackModel = options.fallbackModel || config.config.fallbackModel;
  }

  /**
   * 发送 HTTP 请求
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const requestOptions = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    let lastError;
    for (let i = 0; i < this.retries; i++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        const response = await fetch(url, {
          ...requestOptions,
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
      } catch (error) {
        lastError = error;
        if (i < this.retries - 1) {
          console.warn(`请求失败，重试 ${i + 1}/${this.retries}:`, error.message);
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
      }
    }

    throw lastError;
  }

  /**
   * 检查服务是否可用
   */
  async isAvailable() {
    try {
      await this.request('/api/tags');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * 获取可用模型列表
   */
  async getModels() {
    const response = await this.request('/api/tags');
    return response.models || [];
  }

  /**
   * 检查模型是否存在
   */
  async hasModel(modelName) {
    const models = await this.getModels();
    return models.some(model => model.name.startsWith(modelName));
  }

  /**
   * 拉取模型
   */
  async pullModel(modelName) {
    return new Promise((resolve, reject) => {
      const url = `${this.baseUrl}/api/pull`;
      const body = JSON.stringify({ name: modelName });

      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body
      })
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.body.getReader();
      })
      .then(reader => {
        const decoder = new TextDecoder();
        
        function readStream() {
          return reader.read().then(({ done, value }) => {
            if (done) {
              resolve();
              return;
            }

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n').filter(line => line.trim());
            
            lines.forEach(line => {
              try {
                const data = JSON.parse(line);
                if (data.status) {
                  console.log(`📥 ${data.status}`);
                }
                if (data.error) {
                  reject(new Error(data.error));
                  return;
                }
              } catch (e) {
                // 忽略非 JSON 行
              }
            });

            return readStream();
          });
        }

        return readStream();
      })
      .catch(reject);
    });
  }

  /**
   * 删除模型
   */
  async deleteModel(modelName) {
    return await this.request('/api/delete', {
      method: 'POST',
      body: JSON.stringify({ name: modelName })
    });
  }

  /**
   * 生成聊天响应
   */
  async chat(messages, options = {}) {
    const model = options.model || this.defaultModel;
    const parameters = {
      ...config.config.models[model]?.parameters,
      ...options.parameters
    };

    const body = {
      model,
      messages,
      stream: false,
      options: parameters
    };

    return await this.request('/api/chat', {
      method: 'POST',
      body: JSON.stringify(body)
    });
  }

  /**
   * 流式聊天响应
   */
  async *chatStream(messages, options = {}) {
    const model = options.model || this.defaultModel;
    const parameters = {
      ...config.config.models[model]?.parameters,
      ...options.parameters
    };

    const body = {
      model,
      messages,
      stream: true,
      options: parameters
    };

    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            if (data.message) {
              yield data.message;
            }
            if (data.done) {
              return;
            }
          } catch (e) {
            // 忽略非 JSON 行
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * 生成文本
   */
  async generate(prompt, options = {}) {
    const model = options.model || this.defaultModel;
    const parameters = {
      ...config.config.models[model]?.parameters,
      ...options.parameters
    };

    const body = {
      model,
      prompt,
      stream: false,
      options: parameters
    };

    return await this.request('/api/generate', {
      method: 'POST',
      body: JSON.stringify(body)
    });
  }

  /**
   * 流式文本生成
   */
  async *generateStream(prompt, options = {}) {
    const model = options.model || this.defaultModel;
    const parameters = {
      ...config.config.models[model]?.parameters,
      ...options.parameters
    };

    const body = {
      model,
      prompt,
      stream: true,
      options: parameters
    };

    const response = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            if (data.response) {
              yield data.response;
            }
            if (data.done) {
              return;
            }
          } catch (e) {
            // 忽略非 JSON 行
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * 获取模型信息
   */
  async getModelInfo(modelName) {
    return await this.request(`/api/show`, {
      method: 'POST',
      body: JSON.stringify({ name: modelName })
    });
  }

  /**
   * 创建嵌入向量
   */
  async embed(prompt, model) {
    const body = {
      model: model || this.defaultModel,
      prompt
    };

    return await this.request('/api/embeddings', {
      method: 'POST',
      body: JSON.stringify(body)
    });
  }

  /**
   * 获取系统提示词
   */
  getSystemPrompt(type = 'interview') {
    return config.config.systemPrompts[type] || config.config.systemPrompts.general;
  }

  /**
   * 格式化消息
   */
  formatMessages(userMessage, type = 'interview') {
    const systemPrompt = this.getSystemPrompt(type);
    
    return [
      {
        role: 'system',
        content: systemPrompt
      },
      {
        role: 'user',
        content: userMessage
      }
    ];
  }
}

export default OllamaClient;
