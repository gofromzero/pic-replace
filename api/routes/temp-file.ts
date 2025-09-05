/**
 * 临时文件服务路由
 * 用于在Vercel部署环境中提供生成的图片文件
 */

import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import mime from 'mime';

const router = express.Router();

/**
 * GET /api/temp-file/:filename
 * 提供临时生成的图片文件
 */
router.get('/:filename', (req: Request, res: Response) => {
  try {
    const { filename } = req.params;
    
    // 安全检查：防止路径遍历攻击
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ error: '无效的文件名' });
    }
    
    // 在Vercel环境中从/tmp目录读取文件
    const isVercel = process.env.VERCEL === '1';
    const filePath = isVercel 
      ? path.join('/tmp/results', filename)
      : path.join('uploads/results', filename);
    
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '文件不存在' });
    }
    
    // 获取文件的MIME类型
    const mimeType = mime.getType(filePath) || 'application/octet-stream';
    
    // 设置响应头
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Cache-Control', 'public, max-age=3600'); // 缓存1小时
    
    // 读取并返回文件
    const fileBuffer = fs.readFileSync(filePath);
    res.send(fileBuffer);
    
  } catch (error) {
    console.error('临时文件服务错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

export default router;