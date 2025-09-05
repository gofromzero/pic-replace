/**
 * AI图像处理路由
 * 使用Gemini API实现背景替换和衣服替换功能
 * 基于@google/genai库的正确实现
 */

// 首先加载环境变量
import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import mime from 'mime';
import fs from 'fs';
import { writeFile } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// 初始化Gemini AI - 按照参考代码的方式
const apiKey = process.env.GEMINI_API_KEY;
console.log('调试信息: API Key状态:', apiKey ? '已设置' : '未设置');
console.log('调试信息: API Key长度:', apiKey ? apiKey.length : 0);
if (!apiKey) {
  console.error('警告: GEMINI_API_KEY 环境变量未设置，AI功能将无法正常工作');
}
const ai = new GoogleGenAI({
  apiKey: apiKey || '',
});

/**
 * 保存二进制文件到本地 - 按照参考代码的实现方式
 * @param fileName 文件名
 * @param content 文件内容Buffer
 */
function saveBinaryFile(fileName: string, content: Buffer): void {
  writeFile(fileName, content, 'utf8', (err) => {
    if (err) {
      console.error(`Error writing file ${fileName}:`, err);
      return;
    }
    console.log(`File ${fileName} saved to file system.`);
  });
}

/**
 * 将文件转换为Gemini API所需的格式
 */
function fileToGenerativePart(path: string, mimeType: string) {
  return {
    inlineData: {
      data: Buffer.from(fs.readFileSync(path)).toString('base64'),
      mimeType
    },
  };
}

/**
 * 通用的图像生成函数 - 支持基于原始图片的编辑
 * @param prompt 生成提示词
 * @param filePrefix 文件名前缀
 * @param originalImagePath 原始图片路径（可选，用于图像编辑）
 * @returns 生成的图像信息
 */
async function generateImageWithGemini(prompt: string, filePrefix: string, originalImagePath?: string) {
  // 按照参考代码的配置方式
  const config = {
    responseModalities: [
      'IMAGE',
      'TEXT',
    ],
  };
  const model = 'gemini-2.5-flash-image-preview';
  
  // 构建内容数组，如果有原始图片则包含图片数据
  const parts: any[] = [];
  
  // 如果提供了原始图片路径，则添加图片数据
  if (originalImagePath && fs.existsSync(originalImagePath)) {
    const mimeType = mime.getType(originalImagePath) || 'image/jpeg';
    parts.push(fileToGenerativePart(originalImagePath, mimeType));
  }
  
  // 添加文本提示词
  parts.push({ text: prompt });
  
  const contents = [
    {
      role: 'user',
      parts: parts,
    },
  ];

  // 调用Gemini API生成内容流
  const response = await ai.models.generateContentStream({
    model,
    config,
    contents,
  });
  
  let fileIndex = 0;
  let resultUrl = '';
  let hasGeneratedImage = false;
  
  // 按照参考代码的方式处理流式响应
  for await (const chunk of response) {
    if (!chunk.candidates || !chunk.candidates[0].content || !chunk.candidates[0].content.parts) {
      continue;
    }
    
    // 检查是否有图像数据 - 按照参考代码的检查方式
    if (chunk.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
      const resultId = uuidv4();
      const fileName = `${filePrefix}_${resultId}_${fileIndex++}`;
      const inlineData = chunk.candidates[0].content.parts[0].inlineData;
      const fileExtension = mime.getExtension(inlineData.mimeType || '') || 'jpg';
      const buffer = Buffer.from(inlineData.data || '', 'base64');
      
      // 确保results目录存在 - 支持Vercel部署环境
      const isVercel = process.env.VERCEL === '1';
      const resultsDir = isVercel ? '/tmp/results' : 'uploads/results';
      if (!fs.existsSync(resultsDir)) {
        fs.mkdirSync(resultsDir, { recursive: true });
      }
      
      const filePath = `${resultsDir}/${fileName}.${fileExtension}`;
      saveBinaryFile(filePath, buffer);
      
      // 在Vercel环境中，返回临时文件的API路径
      resultUrl = isVercel ? `/api/temp-file/${fileName}.${fileExtension}` : `/uploads/results/${fileName}.${fileExtension}`;
      hasGeneratedImage = true;
    }
    else if (chunk.text) {
      console.log('Gemini响应文本:', chunk.text);
    }
  }
  
  return {
    success: hasGeneratedImage,
    resultUrl,
    fileName: hasGeneratedImage ? path.basename(resultUrl, path.extname(resultUrl)) : null
  };
}

/**
 * POST /api/ai-process/replace-background
 * 背景替换接口 - 使用重构后的通用图像生成函数
 */
router.post('/replace-background', async (req: Request, res: Response) => {
  try {
    const { imageId, backgroundTemplate, options = {} } = req.body;

    if (!imageId || !backgroundTemplate) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数：imageId 和 backgroundTemplate'
      });
    }

    // 查找原始图片文件
    const possiblePaths = [
      `uploads/images/${imageId}.jpg`,
      `uploads/images/${imageId}.png`,
      `uploads/images/${imageId}.jpeg`,
      `uploads/images/${imageId}.webp`
    ];
    
    let actualImagePath = '';
    for (const possiblePath of possiblePaths) {
      if (fs.existsSync(possiblePath)) {
        actualImagePath = possiblePath;
        break;
      }
    }

    if (!actualImagePath) {
      return res.status(404).json({
        success: false,
        error: '找不到指定的图片文件'
      });
    }

    const startTime = Date.now();

    // 根据背景模板ID生成相应的提示词
    const backgroundPrompts: { [key: string]: string } = {
      'bg_001': '海滩日落背景，金色天空，平静的海浪',
      'bg_002': '现代城市夜景背景，明亮的灯光和摩天大楼',
      'bg_003': '简约白色工作室背景，极简摄影背景',
      'bg_004': '郁郁葱葱的绿色森林背景，高大的树木和自然光线'
    };

    const backgroundDescription = backgroundPrompts[backgroundTemplate] || '专业摄影背景';
    
    // 构建更明确的图像生成提示词，强调保持人物特征
    const prompt = `请帮我将这张人物照片的背景替换为：${backgroundDescription}。请严格保持人物的脸部、发型、身形和姿态完全不变，只替换背景部分。确保背景与人物自然融合，光线和色调协调一致。人物主体必须保持原样，不能有任何改变。请生成高质量的图片。Do not provide text descriptions, only generate the actual image. Generate a realistic photo with the specified background while keeping the person exactly the same.`;

    // 使用通用图像生成函数，传递原始图片路径
    const result = await generateImageWithGemini(prompt, 'background', actualImagePath);

    // 计算处理时间
    const processTime = (Date.now() - startTime) / 1000;

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: '图像生成失败，请重试'
      });
    }

    res.json({
      success: true,
      resultId: result.fileName,
      resultUrl: result.resultUrl,
      processTime: processTime,
      backgroundDescription: backgroundDescription,
      message: '背景替换处理完成'
    });

  } catch (error) {
    console.error('背景替换处理错误:', error);
    
    // 详细的错误处理
    if (error instanceof Error) {
      // API密钥相关错误
      if (error.message.includes('403') || error.message.includes('PERMISSION_DENIED')) {
        return res.status(403).json({
          success: false,
          error: 'API密钥配置错误，请检查Gemini API密钥设置'
        });
      }
      // 网络连接错误
      if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
        return res.status(503).json({
          success: false,
          error: '网络连接失败，请检查网络连接后重试'
        });
      }
      // API配额超限错误
      if (error.message.includes('429') || error.message.includes('quota')) {
        return res.status(429).json({
          success: false,
          error: 'API调用频率超限，请稍后重试'
        });
      }
    }
    
    res.status(500).json({
      success: false,
      error: '背景替换处理失败，请重试'
    });
  }
});

/**
 * POST /api/ai-process/replace-clothing
 * 衣服替换接口 - 使用重构后的通用图像生成函数
 */
router.post('/replace-clothing', async (req: Request, res: Response) => {
  try {
    const { imageId, clothingTemplate, options = {} } = req.body;

    if (!imageId || !clothingTemplate) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数：imageId 和 clothingTemplate'
      });
    }

    // 查找原始图片文件
    const possiblePaths = [
      `uploads/images/${imageId}.jpg`,
      `uploads/images/${imageId}.png`,
      `uploads/images/${imageId}.jpeg`,
      `uploads/images/${imageId}.webp`
    ];
    
    let actualImagePath = '';
    for (const possiblePath of possiblePaths) {
      if (fs.existsSync(possiblePath)) {
        actualImagePath = possiblePath;
        break;
      }
    }

    if (!actualImagePath) {
      return res.status(404).json({
        success: false,
        error: '找不到指定的图片文件'
      });
    }

    const startTime = Date.now();

    // 根据服装模板ID生成相应的提示词
    const clothingPrompts: { [key: string]: string } = {
      'cl_001': '专业商务西装，深蓝色西装外套',
      'cl_002': '休闲白色T恤，舒适的日常穿着',
      'cl_003': '优雅时尚连衣裙，现代风格美丽设计'
    };

    const clothingDescription = clothingPrompts[clothingTemplate] || '时尚服装';
    
    // 构建更明确的图像生成提示词，强调保持人物特征
    const prompt = `请帮我将这张人物照片中的服装替换为：${clothingDescription}。请严格保持人物的脸部、发型、身形、肤色和身体姿态完全不变，只替换服装部分。确保新服装与人物体型自然贴合，光线和阴影效果真实。人物的面部特征和身体特征必须保持原样，不能有任何改变。请生成高质量的图片。Do not provide text descriptions, only generate the actual image. Generate a realistic photo with the specified clothing while keeping the person's face and body exactly the same.`;

    // 使用通用图像生成函数，传递原始图片路径
    const result = await generateImageWithGemini(prompt, 'clothing', actualImagePath);

    // 计算处理时间
    const processTime = (Date.now() - startTime) / 1000;

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: '图像生成失败，请重试'
      });
    }

    res.json({
      success: true,
      resultId: result.fileName,
      resultUrl: result.resultUrl,
      processTime: processTime,
      clothingDescription: clothingDescription,
      message: '服装替换处理完成'
    });

  } catch (error) {
    console.error('服装替换处理错误:', error);
    
    // 详细的错误处理
    if (error instanceof Error) {
      // API密钥相关错误
      if (error.message.includes('403') || error.message.includes('PERMISSION_DENIED')) {
        return res.status(403).json({
          success: false,
          error: 'API密钥配置错误，请检查Gemini API密钥设置'
        });
      }
      // 网络连接错误
      if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
        return res.status(503).json({
          success: false,
          error: '网络连接失败，请检查网络连接后重试'
        });
      }
      // API配额超限错误
      if (error.message.includes('429') || error.message.includes('quota')) {
        return res.status(429).json({
          success: false,
          error: 'API调用频率超限，请稍后重试'
        });
      }
    }
    
    res.status(500).json({
      success: false,
      error: '服装替换处理失败，请重试'
    });
  }
});

/**
 * POST /api/ai-process/generate-background
 * 背景生成接口 - 使用通用图像生成函数
 */
router.post('/generate-background', async (req: Request, res: Response) => {
  try {
    const { description, isRandom = false } = req.body;
    const startTime = Date.now();

    let prompt = '';
    if (isRandom) {
      // 随机生成背景
      const randomBackgrounds = [
        '梦幻的紫色星空背景，闪烁的星星和银河',
        '温暖的日落海滩背景，金色沙滩和橙色天空',
        '现代简约的几何图形背景，蓝色和白色',
        '神秘的森林背景，阳光透过树叶的光影',
        '未来科技感的城市背景，霓虹灯和摩天大楼',
        '优雅的大理石纹理背景，白色和金色',
        '抽象的水彩画背景，柔和的粉色和蓝色',
        '复古的砖墙背景，温暖的棕色调'
      ];
      const randomDescription = randomBackgrounds[Math.floor(Math.random() * randomBackgrounds.length)];
      prompt = `Generate a high-quality background image of ${randomDescription}. Create a realistic, detailed background suitable for portrait photography. Do not provide text descriptions, only generate the actual image.`;
    } else {
      if (!description) {
        return res.status(400).json({
          success: false,
          error: '缺少必要参数：description'
        });
      }
      prompt = `Generate a high-quality background image based on: ${description}. This background should be suitable for portrait photography, with harmonious colors and beautiful composition. Do not provide text descriptions, only generate the actual image.`;
    }

    // 使用通用图像生成函数
    const result = await generateImageWithGemini(prompt, 'bg');
    
    // 计算处理时间
    const processTime = (Date.now() - startTime) / 1000;

    res.json({
      success: true,
      resultId: result.fileName,
      resultUrl: result.resultUrl,
      processTime: processTime,
      prompt: prompt,
      message: '背景生成完成'
    });

  } catch (error) {
    console.error('背景生成错误:', error);
    
    // 详细的错误处理
    if (error instanceof Error) {
      // API密钥相关错误
      if (error.message.includes('403') || error.message.includes('PERMISSION_DENIED')) {
        return res.status(403).json({
          success: false,
          error: 'API密钥配置错误，请检查Gemini API密钥设置'
        });
      }
      // 网络连接错误
      if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
        return res.status(503).json({
          success: false,
          error: '网络连接失败，请检查网络连接后重试'
        });
      }
      // API配额超限错误
      if (error.message.includes('429') || error.message.includes('quota')) {
        return res.status(429).json({
          success: false,
          error: 'API调用频率超限，请稍后重试'
        });
      }
    }
    
    res.status(500).json({
      success: false,
      error: '背景生成失败，请重试'
    });
  }
});

/**
 * POST /api/ai-process/generate-clothing
 * 服装生成接口 - 使用通用图像生成函数
 */
router.post('/generate-clothing', async (req: Request, res: Response) => {
  try {
    const { description, isRandom = false } = req.body;
    const startTime = Date.now();

    let prompt = '';
    if (isRandom) {
      // 随机生成服装
      const randomClothing = [
        '优雅的黑色晚礼服，丝绸材质，经典设计',
        '休闲的牛仔外套配白色T恤，街头风格',
        '商务正装西装，深蓝色，职业感强',
        '波西米亚风格长裙，花卉图案，飘逸感',
        '运动装套装，现代设计，舒适透气',
        '复古风格毛衣，温暖色调，舒适质感',
        '时尚的皮夹克，黑色，摇滚风格',
        '清新的夏日连衣裙，浅色系，轻盈材质'
      ];
      const randomDescription = randomClothing[Math.floor(Math.random() * randomClothing.length)];
      prompt = `Generate a high-quality image of ${randomDescription}. Create a realistic, detailed fashion photograph suitable for display. Do not provide text descriptions, only generate the actual image.`;
    } else {
      if (!description) {
        return res.status(400).json({
          success: false,
          error: '缺少必要参数：description'
        });
      }
      prompt = `Generate a high-quality image of: ${description}. Create a realistic, detailed fashion photograph that is stylish, beautiful, and rich in detail, suitable for display. Do not provide text descriptions, only generate the actual image.`;
    }

    // 使用通用图像生成函数
    const result = await generateImageWithGemini(prompt, 'cloth');
    
    // 计算处理时间
    const processTime = (Date.now() - startTime) / 1000;

    res.json({
      success: true,
      resultId: result.fileName,
      resultUrl: result.resultUrl,
      processTime: processTime,
      prompt: prompt,
      message: '服装生成完成'
    });

  } catch (error) {
    console.error('服装生成错误:', error);
    
    // 详细的错误处理
    if (error instanceof Error) {
      // API密钥相关错误
      if (error.message.includes('403') || error.message.includes('PERMISSION_DENIED')) {
        return res.status(403).json({
          success: false,
          error: 'API密钥配置错误，请检查Gemini API密钥设置'
        });
      }
      // 网络连接错误
      if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
        return res.status(503).json({
          success: false,
          error: '网络连接失败，请检查网络连接后重试'
        });
      }
      // API配额超限错误
      if (error.message.includes('429') || error.message.includes('quota')) {
        return res.status(429).json({
          success: false,
          error: 'API调用频率超限，请稍后重试'
        });
      }
    }
    
    res.status(500).json({
      success: false,
      error: '服装生成失败，请重试'
    });
  }
});

/**
 * POST /api/ai-process/replace-both
 * 同时替换背景和服装接口 - 基于原始图片同时进行背景和服装替换
 */
router.post('/replace-both', async (req: Request, res: Response) => {
  try {
    const { imageId, backgroundTemplate, clothingTemplate, options = {} } = req.body;

    if (!imageId || !backgroundTemplate || !clothingTemplate) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数：imageId、backgroundTemplate 和 clothingTemplate'
      });
    }

    // 查找原始图片文件
    const possiblePaths = [
      `uploads/images/${imageId}.jpg`,
      `uploads/images/${imageId}.png`,
      `uploads/images/${imageId}.jpeg`,
      `uploads/images/${imageId}.webp`
    ];
    
    let actualImagePath = '';
    for (const possiblePath of possiblePaths) {
      if (fs.existsSync(possiblePath)) {
        actualImagePath = possiblePath;
        break;
      }
    }

    if (!actualImagePath) {
      return res.status(404).json({
        success: false,
        error: '找不到指定的图片文件'
      });
    }

    const startTime = Date.now();

    // 背景模板映射
    const backgroundPrompts: { [key: string]: string } = {
      'bg_001': '海滩日落背景，金色天空，平静的海浪',
      'bg_002': '现代城市夜景背景，明亮的灯光和摩天大楼',
      'bg_003': '简约白色工作室背景，极简摄影背景',
      'bg_004': '郁郁葱葱的绿色森林背景，高大的树木和自然光线'
    };

    // 服装模板映射
    const clothingPrompts: { [key: string]: string } = {
      'cl_001': '专业商务西装，深蓝色西装外套',
      'cl_002': '休闲白色T恤，舒适的日常穿着',
      'cl_003': '优雅时尚连衣裙，现代风格美丽设计'
    };

    const backgroundDescription = backgroundPrompts[backgroundTemplate] || '专业摄影背景';
    const clothingDescription = clothingPrompts[clothingTemplate] || '时尚服装';
    
    // 构建同时替换背景和服装的提示词
    const prompt = `请帮我同时替换这张人物照片的背景和服装。背景替换为：${backgroundDescription}；服装替换为：${clothingDescription}。请严格保持人物的脸部、发型、身形、肤色和身体姿态完全不变，只替换背景和服装部分。确保新背景与人物自然融合，新服装与人物体型自然贴合，整体光线和色调协调一致，阴影效果真实。人物的面部特征和身体特征必须保持原样，不能有任何改变。请生成高质量的图片。Do not provide text descriptions, only generate the actual image. Generate a realistic photo with the specified background and clothing while keeping the person's face and body exactly the same.`;

    // 使用通用图像生成函数，传递原始图片路径
    const result = await generateImageWithGemini(prompt, 'both', actualImagePath);

    // 计算处理时间
    const processTime = (Date.now() - startTime) / 1000;

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: '图像生成失败，请重试'
      });
    }

    res.json({
      success: true,
      resultId: result.fileName,
      resultUrl: result.resultUrl,
      processTime: processTime,
      backgroundDescription: backgroundDescription,
      clothingDescription: clothingDescription,
      message: '背景和服装同时替换处理完成'
    });

  } catch (error) {
    console.error('同时替换处理错误:', error);
    
    // 详细的错误处理
    if (error instanceof Error) {
      // API密钥相关错误
      if (error.message.includes('403') || error.message.includes('PERMISSION_DENIED')) {
        return res.status(403).json({
          success: false,
          error: 'API密钥配置错误，请检查Gemini API密钥设置'
        });
      }
      // 网络连接错误
      if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
        return res.status(503).json({
          success: false,
          error: '网络连接失败，请检查网络连接后重试'
        });
      }
      // API配额超限错误
      if (error.message.includes('429') || error.message.includes('quota')) {
        return res.status(429).json({
          success: false,
          error: 'API调用频率超限，请稍后重试'
        });
      }
    }
    
    res.status(500).json({
      success: false,
      error: '同时替换处理失败，请重试'
    });
  }
});

export default router;