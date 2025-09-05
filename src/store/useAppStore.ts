/**
 * 应用状态管理
 * 使用Zustand管理全局状态
 */

import { create } from 'zustand';

// 图片信息接口
interface ImageInfo {
  id: string;
  url: string;
  originalName: string;
  size: number;
  mimeType: string;
}

// 模板信息接口
interface Template {
  id: string;
  name: string;
  category: string;
  thumbnailUrl: string;
  previewUrl: string;
}

// 处理结果接口
interface ProcessResult {
  originalImageUrl: string;
  processedImageUrl: string;
  processType: 'background' | 'clothing';
  templateUsed: Template | null;
  description?: string;
  message?: string;
  generatedDescription?: string; // 新增：AI生成的描述
}

// 应用状态接口
interface AppState {
  // 当前上传的图片
  currentImage: ImageInfo | null;
  
  // 选中的背景模板
  selectedBackgroundTemplate: Template | null;
  
  // 选中的服装模板
  selectedClothingTemplate: Template | null;
  
  // 处理结果
  processResult: any | null;
  
  // 加载状态
  isLoading: boolean;
  
  // 当前处理类型
  currentProcessType: 'background' | 'clothing' | null;
  
  // Actions
  setCurrentImage: (image: any | null) => void;
  setSelectedBackgroundTemplate: (template: Template | null) => void;
  setSelectedClothingTemplate: (template: Template | null) => void;
  setProcessResult: (result: any | null) => void;
  setIsLoading: (loading: boolean) => void;
  setCurrentProcessType: (type: 'background' | 'clothing' | null) => void;
  
  // 重置状态
  resetState: () => void;
}

// 创建状态store
export const useAppStore = create<AppState>((set) => ({
  // 初始状态
  currentImage: null,
  selectedBackgroundTemplate: null,
  selectedClothingTemplate: null,
  processResult: null,
  isLoading: false,
  currentProcessType: null,
  
  // Actions
  setCurrentImage: (image) => set({ currentImage: image }),
  
  setSelectedBackgroundTemplate: (template) => set({ 
    selectedBackgroundTemplate: template,
    currentProcessType: template ? 'background' : null
  }),
  
  setSelectedClothingTemplate: (template) => set({ 
    selectedClothingTemplate: template,
    currentProcessType: template ? 'clothing' : null
  }),
  
  setProcessResult: (result) => set({ processResult: result }),
  
  setIsLoading: (loading) => set({ isLoading: loading }),
  
  setCurrentProcessType: (type) => set({ currentProcessType: type }),
  
  // 重置所有状态
  resetState: () => set({
    currentImage: null,
    selectedBackgroundTemplate: null,
    selectedClothingTemplate: null,
    processResult: null,
    isLoading: false,
    currentProcessType: null
  })
}));

// 导出类型供其他组件使用
export type { ImageInfo, Template, ProcessResult };