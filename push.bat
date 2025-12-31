@echo off
echo ======================================
echo 推送代码到GitHub
echo ======================================
echo.
echo 正在推送到: https://github.com/Yuk11ivan/Inventory-Management-miniprogram.git
echo.
echo 请确保已完成以下步骤：
echo 1. 已创建GitHub仓库
echo 2. 已生成Personal Access Token或配置SSH密钥
echo.
echo 按任意键继续...
pause >nul
echo.
echo 正在推送...
git push -u origin main
echo.
echo ======================================
echo 推送完成！
echo ======================================
pause
