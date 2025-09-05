/**
 * 图片上传路由
 * 处理用户上传的图片文件
 */

import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

const router = express.Router();

// 配置multer存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/images';
    // 确保上传目录存在
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // 生成唯一文件名
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  }
});

// 文件过滤器 - 只允许图片文件
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('只支持 JPEG, PNG, WebP 格式的图片文件'));
  }
};

// 配置multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB限制
  },
  fileFilter: fileFilter
});

/**
 * POST /api/upload
 * 上传图片接口
 */
router.post('/', upload.single('image'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: '请选择要上传的图片文件'
      });
    }

    const { type } = req.body;
    
    // 验证图片类型参数
    if (!type || type !== 'portrait') {
      return res.status(400).json({
        success: false,
        error: '图片类型参数错误，当前只支持 portrait 类型'
      });
    }

    // 生成图片ID和访问URL
    const imageId = path.parse(req.file.filename).name;
    const imageUrl = `/uploads/images/${req.file.filename}`;

    // 返回上传结果
    res.json({
      success: true,
      imageId: imageId,
      imageUrl: imageUrl,
      originalName: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype
    });

  } catch (error) {
    console.error('图片上传错误:', error);
    res.status(500).json({
      success: false,
      error: '图片上传失败，请重试'
    });
  }
});

export default router;