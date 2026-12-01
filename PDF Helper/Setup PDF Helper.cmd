@echo off
cd /d "%~dp0"
py -3 setup.py
if errorlevel 1 echo Setup could not finish. Check Python 3.11+ and the extension ID.
pause
