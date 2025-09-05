/**
 * 模板管理路由
 * 提供背景和服装模板数据
 */

import express, { Request, Response } from 'express';

const router = express.Router();

// 模拟模板数据 - 实际项目中应该从数据库获取
const templates = {
  background: [
    {
      id: 'bg_001',
      name: '海滩日落',
      category: 'outdoor',
      thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20sunset%20beach%20background%20with%20golden%20sky%20and%20calm%20ocean%20waves&image_size=landscape_16_9',
      previewUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20sunset%20beach%20background%20with%20golden%20sky%20and%20calm%20ocean%20waves&image_size=landscape_16_9'
    },
    {
      id: 'bg_002',
      name: '城市夜景',
      category: 'urban',
      thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20city%20skyline%20at%20night%20with%20bright%20lights%20and%20skyscrapers&image_size=landscape_16_9',
      previewUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20city%20skyline%20at%20night%20with%20bright%20lights%20and%20skyscrapers&image_size=landscape_16_9'
    },
    {
      id: 'bg_003',
      name: '简约白色',
      category: 'studio',
      thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=clean%20white%20studio%20background%20minimalist%20photography%20backdrop&image_size=landscape_16_9',
      previewUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=clean%20white%20studio%20background%20minimalist%20photography%20backdrop&image_size=landscape_16_9'
    },
    {
      id: 'bg_004',
      name: '森林绿意',
      category: 'nature',
      thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=lush%20green%20forest%20background%20with%20tall%20trees%20and%20natural%20lighting&image_size=landscape_16_9',
      previewUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=lush%20green%20forest%20background%20with%20tall%20trees%20and%20natural%20lighting&image_size=landscape_16_9'
    }
  ],
  clothing: [
    {
      id: 'cl_001',
      name: '商务西装',
      category: 'formal',
      thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20business%20suit%20formal%20attire%20navy%20blue%20blazer&image_size=portrait_4_3',
      previewUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20business%20suit%20formal%20attire%20navy%20blue%20blazer&image_size=portrait_4_3'
    },
    {
      id: 'cl_002',
      name: '休闲T恤',
      category: 'casual',
      thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=casual%20white%20t-shirt%20comfortable%20everyday%20wear&image_size=portrait_4_3',
      previewUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=casual%20white%20t-shirt%20comfortable%20everyday%20wear&image_size=portrait_4_3'
    },
    {
      id: 'cl_003',
      name: '时尚连衣裙',
      category: 'fashion',
      thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20fashion%20dress%20modern%20style%20beautiful%20design&image_size=portrait_4_3',
      previewUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20fashion%20dress%20modern%20style%20beautiful%20design&image_size=portrait_4_3'
    }
  ]
};

/**
 * GET /api/templates
 * 获取模板列表
 */
router.get('/', (req: Request, res: Response) => {
  try {
    const { type, category } = req.query;

    // 验证模板类型
    if (!type || (type !== 'background' && type !== 'clothing')) {
      return res.status(400).json({
        success: false,
        error: '模板类型参数错误，支持的类型：background, clothing'
      });
    }

    let filteredTemplates = templates[type as keyof typeof templates];

    // 按分类过滤
    if (category && typeof category === 'string') {
      filteredTemplates = filteredTemplates.filter(template => 
        template.category === category
      );
    }

    res.json({
      success: true,
      templates: filteredTemplates,
      total: filteredTemplates.length
    });

  } catch (error) {
    console.error('获取模板列表错误:', error);
    res.status(500).json({
      success: false,
      error: '获取模板列表失败，请重试'
    });
  }
});

/**
 * GET /api/templates/categories
 * 获取模板分类列表
 */
router.get('/categories', (req: Request, res: Response) => {
  try {
    const { type } = req.query;

    if (!type || (type !== 'background' && type !== 'clothing')) {
      return res.status(400).json({
        success: false,
        error: '模板类型参数错误，支持的类型：background, clothing'
      });
    }

    const templateList = templates[type as keyof typeof templates];
    const categories = [...new Set(templateList.map(template => template.category))];

    res.json({
      success: true,
      categories: categories
    });

  } catch (error) {
    console.error('获取模板分类错误:', error);
    res.status(500).json({
      success: false,
      error: '获取模板分类失败，请重试'
    });
  }
});

export default router;