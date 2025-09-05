/**
 * 主应用组件
 * 配置路由系统和全局布局
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Editor from './pages/Editor';
import Result from './pages/Result';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* 首页 */}
          <Route path="/" element={<Home />} />
          {/* 编辑页面 */}
          <Route path="/editor" element={<Editor />} />
          {/* 结果页面 */}
          <Route path="/result" element={<Result />} />
          {/* 404页面 */}
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                <p className="text-gray-600 mb-8">页面未找到</p>
                <a 
                  href="/" 
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  返回首页
                </a>
              </div>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
