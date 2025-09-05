/**
 * 结果页面组件
 * 展示AI处理结果和下载功能
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Download, 
  RefreshCw, 
  Share2, 
  Heart,
  Star,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function Result() {
  const navigate = useNavigate();
  const { processResult, currentImage } = useAppStore();

  // 如果没有处理结果，重定向到编辑页面
  useEffect(() => {
    if (!processResult || !currentImage) {
      navigate('/editor');
    }
  }, [processResult, currentImage, navigate]);

  if (!processResult || !currentImage) {
    return null;
  }

  // 处理下载
  const handleDownload = async () => {
    try {
      const response = await fetch(processResult.processedImageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-edited-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('下载失败:', error);
      alert('下载失败，请重试');
    }
  };

  // 处理分享
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'AI图像编辑结果',
          text: '看看我用AI编辑的照片效果！',
          url: window.location.href
        });
      } catch (error) {
        console.error('分享失败:', error);
      }
    } else {
      // 复制链接到剪贴板
      navigator.clipboard.writeText(window.location.href).then(() => {
        alert('链接已复制到剪贴板');
      });
    }
  };

  // 继续编辑
  const handleContinueEdit = () => {
    navigate('/editor');
  };

  // 重新开始
  const handleStartOver = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* 顶部导航 */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate('/editor')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>返回编辑</span>
            </button>
            <div className="flex items-center space-x-2">
              <Sparkles className="w-6 h-6 text-blue-600" />
              <span className="text-lg font-semibold text-gray-900">处理完成</span>
            </div>
            <div className="w-20"></div>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 成功提示 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <Star className="w-8 h-8 text-green-600 fill-current" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI处理完成！ 🎉
          </h1>
          <p className="text-lg text-gray-600">
            您的{processResult.processType === 'background' ? '背景' : '服装'}替换效果已生成
          </p>
        </div>

        {/* 对比展示区域 */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* 原图 */}
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">原图</h3>
              <div className="relative">
                <img
                  src={processResult.originalImageUrl}
                  alt="原图"
                  className="w-full h-80 object-cover rounded-xl shadow-md"
                />
                <div className="absolute top-3 left-3 bg-black/50 text-white px-2 py-1 rounded text-sm">
                  Before
                </div>
              </div>
            </div>

            {/* 处理后 */}
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {processResult.processType === 'background' ? '背景替换后' : '服装替换后'}
              </h3>
              <div className="relative">
                <img
                  src={processResult.processedImageUrl}
                  alt="处理后"
                  className="w-full h-80 object-cover rounded-xl shadow-md ring-2 ring-blue-200"
                />
                <div className="absolute top-3 left-3 bg-blue-600 text-white px-2 py-1 rounded text-sm">
                  After
                </div>
                <div className="absolute top-3 right-3 bg-green-500 text-white p-1 rounded-full">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* AI处理描述 */}
          {processResult.description && (
            <div className="mt-8 p-4 bg-blue-50 rounded-xl">
              <h4 className="font-semibold text-blue-900 mb-2">AI处理说明：</h4>
              <p className="text-blue-800">{processResult.description}</p>
            </div>
          )}

          {/* AI生成描述 */}
          {processResult.generatedDescription && (
            <div className="mt-4 p-4 bg-purple-50 rounded-xl">
              <h4 className="font-semibold text-purple-900 mb-2 flex items-center space-x-2">
                <Sparkles className="w-4 h-4" />
                <span>AI生成描述：</span>
              </h4>
              <p className="text-purple-800">{processResult.generatedDescription}</p>
            </div>
          )}

          {/* 使用的模板信息 */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl">
            <h4 className="font-semibold text-gray-900 mb-2">使用模板：</h4>
            <div className="flex items-center space-x-3">
              <img
                src={processResult.templateUsed.previewUrl}
                alt={processResult.templateUsed.name}
                className="w-12 h-12 object-cover rounded-lg"
              />
              <div>
                <p className="font-medium text-gray-900">{processResult.templateUsed.name}</p>
                <p className="text-sm text-gray-600">{processResult.templateUsed.category}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 操作按钮区域 */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <button
            onClick={handleDownload}
            className="bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl"
          >
            <Download className="w-5 h-5" />
            <span>下载图片</span>
          </button>

          <button
            onClick={handleShare}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl"
          >
            <Share2 className="w-5 h-5" />
            <span>分享结果</span>
          </button>

          <button
            onClick={handleContinueEdit}
            className="bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl"
          >
            <RefreshCw className="w-5 h-5" />
            <span>继续编辑</span>
          </button>

          <button
            onClick={handleStartOver}
            className="bg-gray-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>重新开始</span>
          </button>
        </div>

        {/* 用户反馈区域 */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
            对结果满意吗？ 💝
          </h3>
          <div className="flex justify-center space-x-4">
            <button className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
              <Heart className="w-5 h-5" />
              <span>很满意</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors">
              <Star className="w-5 h-5" />
              <span>还不错</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
              <RefreshCw className="w-5 h-5" />
              <span>需要改进</span>
            </button>
          </div>
        </div>

        {/* 推荐继续使用 */}
        <div className="mt-8 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">还想尝试更多效果？</h3>
            <p className="text-blue-100 mb-6">
              继续上传新照片，体验更多AI图像编辑功能
            </p>
            <button
              onClick={handleStartOver}
              className="bg-white text-blue-600 px-8 py-3 rounded-full font-semibold hover:bg-gray-50 transition-colors flex items-center space-x-2 mx-auto"
            >
              <span>开始新的编辑</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}