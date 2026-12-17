@echo off
rem Drag a PDF (or PCL/PS/TXT) file onto this .bat to print it. No driver install needed.
rem 1) Edit the line below: \\HOSTPC = the PC name, PRINTERNAME = the shared printer name
rem    (exactly as shown in File Explorer under \\HOSTPC)
set PRINTER=\\HOSTPC\PRINTERNAME

if "%~1"=="" (
  echo Drag a file onto this .bat file, or run: print-to-share.bat file.pdf
  pause
  exit /b
)
:next
if "%~1"=="" goto done
echo Sending "%~1" to %PRINTER% ...
copy /b "%~1" "%PRINTER%"
shift
goto next
:done
pause
