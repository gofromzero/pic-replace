/**
 * 编辑页面组件
 * 实现图片上传、模板选择和AI处理功能
 */

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, 
  Image as ImageIcon, 
  Palette, 
  Shirt, 
  ArrowLeft, 
  Loader2, 
  Check,
  X,
  Download,
  RefreshCw,
  MessageCircle,
  Shuffle,
  Send
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { apiService } from '../services/api';

type ProcessType = 'background' | 'clothing' | 'both';

export default function Editor() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    currentImage,
    selectedBackgroundTemplate,
    selectedClothingTemplate,
    processResult,
    isLoading,
    currentProcessType,
    setCurrentImage,
    setSelectedBackgroundTemplate,
    setSelectedClothingTemplate,
    setProcessResult,
    setIsLoading,
    setCurrentProcessType
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<ProcessType>('background');
  const [templates, setTemplates] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dragOver, setDragOver] = useState(false);
  const [dialogInput, setDialogInput] = useState<string>('');
  const [showDialogInput, setShowDialogInput] = useState(false);

  // 加载模板数据
  useEffect(() => {
    loadTemplates();
    loadCategories();
  }, [activeTab]);

  const loadTemplates = async () => {
    try {
      const response = await apiService.getTemplates(activeTab);
      setTemplates(response.templates);
    } catch (error) {
      console.error('加载模板失败:', error);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await apiService.getTemplateCategories();
      setCategories(['all', ...response.categories]);
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  };

  // 处理文件上传
  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('图片大小不能超过10MB');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.uploadImage(file, 'portrait');
      setCurrentImage({
        id: response.imageId,
        url: response.imageUrl,
        originalName: file.name
      });
    } catch (error) {
      console.error('上传失败:', error);
      alert('上传失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 处理拖拽上传
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  // 处理文件选择
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  // 处理模板选择
  const handleTemplateSelect = (template: any) => {
    if (activeTab === 'background') {
      setSelectedBackgroundTemplate(template);
    } else {
      setSelectedClothingTemplate(template);
    }
  };

  // 处理AI处理
  const handleProcess = async () => {
    if (!currentImage) {
      alert('请先上传图片');
      return;
    }

    // 同时替换模式需要检查两个模板
    if (activeTab === 'both') {
      if (!selectedBackgroundTemplate || !selectedClothingTemplate) {
        alert('请同时选择背景和服装模板');
        return;
      }
    } else {
      const selectedTemplate = activeTab === 'background' 
        ? selectedBackgroundTemplate 
        : selectedClothingTemplate;

      if (!selectedTemplate) {
        alert('请选择模板');
        return;
      }
    }

    setIsLoading(true);
    setCurrentProcessType(activeTab);

    try {
      let response;
      if (activeTab === 'background') {
        response = await apiService.replaceBackground(currentImage.id, selectedBackgroundTemplate!.id);
      } else if (activeTab === 'clothing') {
        response = await apiService.replaceClothing(currentImage.id, selectedClothingTemplate!.id);
      } else if (activeTab === 'both') {
        // 同时替换背景和服装
        response = await apiService.replaceBoth(
          currentImage.id, 
          selectedBackgroundTemplate!.id, 
          selectedClothingTemplate!.id
        );
      }
      
      setProcessResult({
        originalImageUrl: currentImage.url,
        processedImageUrl: response.processedImageUrl || currentImage.url,
        processType: activeTab,
        templateUsed: activeTab === 'both' 
          ? { background: selectedBackgroundTemplate, clothing: selectedClothingTemplate }
          : (activeTab === 'background' ? selectedBackgroundTemplate : selectedClothingTemplate),
        description: response.description
      });
      
      // 跳转到结果页面
      navigate('/result');
    } catch (error) {
      console.error('处理失败:', error);
      alert('处理失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 处理对话生成
  const handleDialogGenerate = async () => {
    if (!currentImage) {
      alert('请先上传图片');
      return;
    }

    if (!dialogInput.trim()) {
      alert('请输入描述内容');
      return;
    }

    setIsLoading(true);
    setCurrentProcessType(activeTab);

    try {
      let response;
      if (activeTab === 'background') {
        response = await apiService.generateBackground(currentImage.id, dialogInput.trim());
      } else {
        response = await apiService.generateClothing(currentImage.id, dialogInput.trim());
      }
      
      setProcessResult({
        originalImageUrl: currentImage.url,
        processedImageUrl: response.processedImageUrl || currentImage.url,
        processType: activeTab,
        templateUsed: null,
        description: response.description,
        generatedDescription: response.backgroundDescription || response.clothingDescription
      });
      
      // 跳转到结果页面
      navigate('/result');
    } catch (error) {
      console.error('对话生成失败:', error);
      alert('对话生成失败，请重试');
    } finally {
      setIsLoading(false);
      setDialogInput('');
      setShowDialogInput(false);
    }
  };

  // 处理随机生成
  const handleRandomGenerate = async () => {
    if (!currentImage) {
      alert('请先上传图片');
      return;
    }

    setIsLoading(true);
    setCurrentProcessType(activeTab);

    try {
      let response;
      if (activeTab === 'background') {
        response = await apiService.generateBackground(currentImage.id, '', true);
      } else {
        response = await apiService.generateClothing(currentImage.id, '', true);
      }
      
      setProcessResult({
        originalImageUrl: currentImage.url,
        processedImageUrl: response.processedImageUrl || currentImage.url,
        processType: activeTab,
        templateUsed: null,
        description: response.description,
        generatedDescription: response.backgroundDescription || response.clothingDescription
      });
      
      // 跳转到结果页面
      navigate('/result');
    } catch (error) {
      console.error('随机生成失败:', error);
      alert('随机生成失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 过滤模板
  const filteredTemplates = templates.filter(template => 
    selectedCategory === 'all' || template.category === selectedCategory
  );

  const selectedTemplate = activeTab === 'background' 
    ? selectedBackgroundTemplate 
    : selectedClothingTemplate;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>返回首页</span>
            </button>
            <h1 className="text-xl font-semibold text-gray-900">AI图像编辑器</h1>
            <div className="w-20"></div> {/* 占位符保持居中 */}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* 左侧：图片上传区域 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <ImageIcon className="w-5 h-5 mr-2" />
                上传图片
              </h2>
              
              {!currentImage ? (
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragOver 
                      ? 'border-blue-400 bg-blue-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                >
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">拖拽图片到此处或点击上传</p>
                  <p className="text-sm text-gray-500 mb-4">支持 JPG、PNG、WebP 格式，最大 10MB</p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                        上传中...
                      </>
                    ) : (
                      '选择图片'
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative">
                    <img
                      src={currentImage.url}
                      alt="上传的图片"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => setCurrentImage(null)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-sm text-gray-600">
                    <p className="font-medium">{currentImage.originalName}</p>
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    重新上传
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </div>

          {/* 右侧：模板选择区域 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              {/* 标签页切换 */}
              <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => setActiveTab('background')}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
                    activeTab === 'background'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Palette className="w-4 h-4" />
                  <span>背景替换</span>
                </button>
                <button
                  onClick={() => setActiveTab('clothing')}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
                    activeTab === 'clothing'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Shirt className="w-4 h-4" />
                  <span>服装替换</span>
                </button>
                <button
                  onClick={() => setActiveTab('both')}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
                    activeTab === 'both'
                      ? 'bg-white text-purple-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>同时替换</span>
                </button>
              </div>

              {/* 分类筛选 */}
              <div className="mb-6">
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3 py-1 rounded-full text-sm transition-colors ${
                        selectedCategory === category
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category === 'all' ? '全部' : category}
                    </button>
                  ))}
                </div>
              </div>

              {/* 模板网格 */}
              {activeTab === 'both' ? (
                // 同时替换模式：显示背景和服装两个选择区域
                <div className="space-y-6 mb-6">
                  {/* 背景模板选择 */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-gray-900">选择背景模板</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-48 overflow-y-auto">
                      {filteredTemplates
                        .filter(template => template.type === 'background')
                        .map(template => {
                          const isSelected = selectedBackgroundTemplate?.id === template.id;
                          return (
                            <div
                              key={template.id}
                              onClick={() => setSelectedBackgroundTemplate(template)}
                              className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                                isSelected
                                  ? 'border-blue-500 ring-2 ring-blue-200'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <img
                                src={template.previewUrl}
                                alt={template.name}
                                className="w-full h-20 object-cover"
                              />
                              <div className="p-2">
                                <p className="text-xs font-medium text-gray-900 truncate">
                                  {template.name}
                                </p>
                              </div>
                              {isSelected && (
                                <div className="absolute top-1 right-1 bg-blue-500 text-white p-1 rounded-full">
                                  <Check className="w-3 h-3" />
                                </div>
                              )}
                            </div>
                          );
                        })
                      }
                    </div>
                  </div>
                  
                  {/* 服装模板选择 */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-gray-900">选择服装模板</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-48 overflow-y-auto">
                      {filteredTemplates
                        .filter(template => template.type === 'clothing')
                        .map(template => {
                          const isSelected = selectedClothingTemplate?.id === template.id;
                          return (
                            <div
                              key={template.id}
                              onClick={() => setSelectedClothingTemplate(template)}
                              className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                                isSelected
                                  ? 'border-purple-500 ring-2 ring-purple-200'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <img
                                src={template.previewUrl}
                                alt={template.name}
                                className="w-full h-20 object-cover"
                              />
                              <div className="p-2">
                                <p className="text-xs font-medium text-gray-900 truncate">
                                  {template.name}
                                </p>
                              </div>
                              {isSelected && (
                                <div className="absolute top-1 right-1 bg-purple-500 text-white p-1 rounded-full">
                                  <Check className="w-3 h-3" />
                                </div>
                              )}
                            </div>
                          );
                        })
                      }
                    </div>
                  </div>
                </div>
              ) : (
                // 单独替换模式：原有逻辑
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
                  {filteredTemplates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() => handleTemplateSelect(template)}
                      className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                        selectedTemplate?.id === template.id
                          ? 'border-blue-500 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={template.previewUrl}
                        alt={template.name}
                        className="w-full h-24 object-cover"
                      />
                      {selectedTemplate?.id === template.id && (
                        <div className="absolute top-1 right-1 bg-blue-500 text-white p-1 rounded-full">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                      <div className="p-2">
                        <p className="text-xs font-medium text-gray-900 truncate">
                          {template.name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* AI智能生成区域 */}
              <div className="border-t border-gray-200 pt-6 mb-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                    <div className="p-2 bg-purple-600 rounded-lg">
                      <MessageCircle className="w-5 h-5 text-white" />
                    </div>
                    <span>AI智能生成</span>
                  </h3>
                </div>

                {/* 对话式生成 */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setShowDialogInput(!showDialogInput)}
                      className="flex items-center space-x-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>描述生成</span>
                    </button>
                    <button
                      onClick={handleRandomGenerate}
                      disabled={!currentImage || isLoading}
                      className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Shuffle className="w-4 h-4" />
                      <span>随机生成</span>
                    </button>
                  </div>

                  {showDialogInput && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={dialogInput}
                          onChange={(e) => setDialogInput(e.target.value)}
                          placeholder={`描述你想要的${activeTab === 'background' ? '背景' : '服装'}...`}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleDialogGenerate();
                            }
                          }}
                        />
                        <button
                          onClick={handleDialogGenerate}
                          disabled={!currentImage || !dialogInput.trim() || isLoading}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                          <Send className="w-4 h-4" />
                          <span>生成</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 模板选择提示 */}
              <div className="mb-4 text-center">
                <p className="text-gray-600 text-sm">
                  选择预设模板进行{activeTab === 'background' ? '背景' : '服装'}替换
                </p>
              </div>

              {/* 处理按钮 */}
              <div className="flex justify-center">
                <button
                  onClick={handleProcess}
                  disabled={!currentImage || !selectedTemplate || isLoading}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-300 flex items-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>AI处理中...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-5 h-5" />
                      <span>开始{activeTab === 'background' ? '背景' : '服装'}替换</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}