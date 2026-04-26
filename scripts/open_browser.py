"""在浏览器中打开应用"""
import webbrowser
import time

url = "http://localhost:8000/static/index.html"
print(f"正在打开浏览器: {url}")
webbrowser.open(url)
print("浏览器已打开！")
print("\n请在浏览器中测试以下功能：")
print("1. 相册列表是否正常显示")
print("2. 图片网格是否正常显示")
print("3. 搜索功能是否正常")
print("4. 图片上传功能是否正常")
print("5. 相册创建/删除功能是否正常")
print("6. 图片删除功能是否正常")
