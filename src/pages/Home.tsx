/**
 * 首页组件
 * 展示产品介绍和快速开始功能
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Sparkles, Palette, ArrowRight, Upload, Zap, Star } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [currentExample, setCurrentExample] = useState(0);

  // 示例效果图数据
  const examples = [
    {
      title: '背景替换效果',
      before: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=portrait%20photo%20of%20person%20in%20office%20background&image_size=square',
      after: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=same%20person%20portrait%20with%20beautiful%20beach%20sunset%20background&image_size=square'
    },
    {
      title: '服装替换效果',
      before: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=person%20wearing%20casual%20clothes%20portrait&image_size=square',
      after: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=same%20person%20wearing%20professional%20business%20suit&image_size=square'
    }
  ];

  // 功能特点数据
  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'AI智能处理',
      description: '采用最新的Gemini AI技术，智能识别人物主体，精准替换背景和服装'
    },
    {
      icon: <Palette className="w-8 h-8" />,
      title: '丰富模板库',
      description: '提供多种风格的背景和服装模板，满足不同场景需求'
    },
    {
      icon: <Camera className="w-8 h-8" />,
      title: '专业效果',
      description: '自动调整光线和色调，确保替换效果自然真实'
    }
  ];

  const handleStartNow = () => {
    navigate('/editor');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* 导航栏 */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AI图像编辑
              </span>
            </div>
            <button
              onClick={handleStartNow}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full hover:shadow-lg transition-all duration-300 flex items-center space-x-2"
            >
              <span>立即体验</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* 主要内容区域 */}
      <main>
        {/* 英雄区域 */}
        <section className="relative py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-4xl sm:text-6xl font-bold text-gray-900 mb-6">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AI智能图像编辑
              </span>
              <br />
              <span className="text-gray-700">让照片更精彩 ✨</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              上传人物照片，一键替换背景和服装。采用最新AI技术，效果自然真实，操作简单快捷。
              无需专业技能，人人都能制作专业级照片。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={handleStartNow}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:shadow-xl transition-all duration-300 flex items-center space-x-2 group"
              >
                <Upload className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>开始编辑照片</span>
              </button>
              <div className="flex items-center space-x-1 text-yellow-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
                <span className="text-gray-600 ml-2">用户好评如潮</span>
              </div>
            </div>
          </div>
        </section>

        {/* 效果展示区域 */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              看看AI的神奇效果 🎨
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              {examples.map((example, index) => (
                <div key={index} className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 text-center">
                    {example.title}
                  </h3>
                  <div className="flex items-center justify-center space-x-4">
                    <div className="text-center">
                      <img
                        src={example.before}
                        alt="处理前"
                        className="w-32 h-32 object-cover rounded-lg shadow-md"
                      />
                      <p className="text-sm text-gray-600 mt-2">处理前</p>
                    </div>
                    <ArrowRight className="w-8 h-8 text-blue-600" />
                    <div className="text-center">
                      <img
                        src={example.after}
                        alt="处理后"
                        className="w-32 h-32 object-cover rounded-lg shadow-md"
                      />
                      <p className="text-sm text-gray-600 mt-2">处理后</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 功能特点区域 */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              为什么选择我们？ 🚀
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div key={index} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="text-blue-600 mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA区域 */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              准备好创造精彩照片了吗？ 📸
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              立即开始，体验AI图像编辑的魅力
            </p>
            <button
              onClick={handleStartNow}
              className="bg-white text-blue-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gray-50 transition-colors duration-300 flex items-center space-x-2 mx-auto group"
            >
              <Camera className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>开始编辑</span>
            </button>
          </div>
        </section>
      </main>

      {/* 页脚 */}
      <footer className="bg-gray-900 text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Sparkles className="w-6 h-6 text-blue-400" />
            <span className="text-lg font-semibold">AI图像编辑</span>
          </div>
          <p className="text-gray-400">
            © 2024 AI图像编辑平台. 让每张照片都更精彩.
          </p>
        </div>
      </footer>
    </div>
  );
}