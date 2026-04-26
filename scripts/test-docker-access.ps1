=== 测试 Docker 服务访问 ===

1. 测试 API 根路径 (http://localhost:8000/)
✗ 无法访问 API 根路径
错误: The request was canceled due to the configured HttpClient.Timeout of 5 seconds elapsing.

2. 测试健康检查 (http://localhost:8000/health)
✗ 无法访问健康检查
错误: The request was canceled due to the configured HttpClient.Timeout of 5 seconds elapsing.

3. 测试静态文件 (http://localhost:8000/static/gallery.html)



