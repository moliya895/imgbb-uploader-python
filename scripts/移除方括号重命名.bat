@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo ========================================
echo 批量重命名：移除文件名中的方括号及内容
echo ========================================
echo.

:: 设置要搜索的目录（默认为当前目录）
set "TARGET_DIR=%~dp0"
if "%1" neq "" set "TARGET_DIR=%~1"

echo 目标目录: %TARGET_DIR%
echo.

:: 统计数量
set /a FILE_COUNT=0
set /a FOLDER_COUNT=0
set /a RENAMED=0

echo 正在扫描文件和文件夹...
echo.

:: 先列出所有需要重命名的项目
echo ========== 文件 ==========
for /r "%TARGET_DIR%" %%F in (*[*]*) do (
    set "OLDNAME=%%~nxF"
    set "NEWNAME=!OLDNAME!"
    
    :: 移除方括号及其内容
    call :RemoveBrackets "!NEWNAME!" NEWNAME
    
    if "!OLDNAME!" neq "!NEWNAME!" (
        set /a FILE_COUNT+=1
        echo [!FILE_COUNT!] 文件
        echo     原名: !OLDNAME!
        echo     新名: !NEWNAME!
        echo.
    )
)

echo ========== 文件夹 ==========
:: 列出所有需要重命名的文件夹（从深到浅，避免路径问题）
for /f "delims=" %%D in ('dir /b /s /ad "%TARGET_DIR%" ^| sort /r') do (
    set "FULLPATH=%%D"
    set "OLDNAME=%%~nxD"
    set "NEWNAME=!OLDNAME!"
    
    :: 检查是否包含方括号
    echo !OLDNAME! | findstr /C:"[" >nul
    if !errorlevel! equ 0 (
        :: 移除方括号及其内容
        call :RemoveBrackets "!NEWNAME!" NEWNAME
        
        if "!OLDNAME!" neq "!NEWNAME!" (
            set /a FOLDER_COUNT+=1
            echo [!FOLDER_COUNT!] 文件夹
            echo     原名: !OLDNAME!
            echo     新名: !NEWNAME!
            echo.
        )
    )
)

echo ========================================
echo 找到 %FILE_COUNT% 个文件，%FOLDER_COUNT% 个文件夹需要重命名
echo ========================================
echo.

if %FILE_COUNT% equ 0 if %FOLDER_COUNT% equ 0 (
    echo 没有找到需要重命名的项目。
    pause
    exit /b 0
)

:: 确认重命名
set /p CONFIRM="确定要重命名这些项目吗？(Y/N): "
if /i "%CONFIRM%" neq "Y" (
    echo 操作已取消。
    pause
    exit /b 0
)

echo.
echo 开始重命名...
echo.

:: 先重命名文件夹（从深到浅）
echo ========== 重命名文件夹 ==========
for /f "delims=" %%D in ('dir /b /s /ad "%TARGET_DIR%" ^| sort /r') do (
    set "FULLPATH=%%D"
    set "OLDNAME=%%~nxD"
    set "NEWNAME=!OLDNAME!"
    set "PARENT=%%~dpD"
    
    :: 检查是否包含方括号
    echo !OLDNAME! | findstr /C:"[" >nul
    if !errorlevel! equ 0 (
        call :RemoveBrackets "!NEWNAME!" NEWNAME
        
        if "!OLDNAME!" neq "!NEWNAME!" (
            ren "%%D" "!NEWNAME!" 2>nul
            if !errorlevel! equ 0 (
                set /a RENAMED+=1
                echo [✓] !OLDNAME! -^> !NEWNAME!
            ) else (
                echo [✗] 重命名失败: !OLDNAME!
            )
        )
    )
)

echo.
echo ========== 重命名文件 ==========
:: 重命名文件
for /r "%TARGET_DIR%" %%F in (*[*]*) do (
    set "FULLPATH=%%F"
    set "OLDNAME=%%~nxF"
    set "NEWNAME=!OLDNAME!"
    set "DIR=%%~dpF"
    
    call :RemoveBrackets "!NEWNAME!" NEWNAME
    
    if "!OLDNAME!" neq "!NEWNAME!" (
        :: 检查新文件名是否已存在
        if exist "!DIR!!NEWNAME!" (
            echo [⚠] 跳过（目标已存在）: !OLDNAME!
        ) else (
            ren "%%F" "!NEWNAME!" 2>nul
            if !errorlevel! equ 0 (
                set /a RENAMED+=1
                echo [✓] !OLDNAME! -^> !NEWNAME!
            ) else (
                echo [✗] 重命名失败: !OLDNAME!
            )
        )
    )
)

echo.
echo ========================================
echo 重命名完成！
echo 共重命名 %RENAMED% 个项目
echo ========================================
pause
exit /b 0

:: ========== 子程序：移除方括号及其内容 ==========
:RemoveBrackets
setlocal enabledelayedexpansion
set "STR=%~1"
set "RESULT="

:loop
:: 查找左括号位置
set "LEFT_POS=-1"
set "RIGHT_POS=-1"
set "LEN=0"

:: 遍历字符串
for /l %%i in (0,1,255) do (
    set "CHAR=!STR:~%%i,1!"
    if "!CHAR!"=="" goto :done_search
    
    if "!CHAR!"=="[" (
        set "LEFT_POS=%%i"
    )
    if "!CHAR!"=="]" if !LEFT_POS! geq 0 (
        set "RIGHT_POS=%%i"
        goto :found_bracket
    )
)

:done_search
:: 没有找到括号，返回原字符串
set "RESULT=!STR!"
goto :return_result

:found_bracket
:: 提取括号前后的部分
if !LEFT_POS! gtr 0 (
    set /a "BEFORE_LEN=!LEFT_POS!"
    for /l %%i in (0,1,!BEFORE_LEN!) do (
        set "RESULT=!RESULT!!STR:~%%i,1!"
    )
)

set /a "AFTER_POS=!RIGHT_POS!+1"
set "AFTER=!STR:~%AFTER_POS%!"
set "STR=!RESULT!!AFTER!"
set "RESULT="
goto :loop

:return_result
:: 清理多余空格
set "RESULT=!RESULT:  = !"
set "RESULT=!RESULT:  = !"
set "RESULT=!RESULT: .=.!"
set "RESULT=!RESULT: _=_!"

:: 去除首尾空格
for /f "tokens=* delims= " %%a in ("!RESULT!") do set "RESULT=%%a"

endlocal & set "%~2=%RESULT%"
goto :eof
