@echo off
REM ============================================================================
REM make-win.bat
REM
REM Wrapper around `nx run rapid-cmi5-electron:make` for Windows machines where
REM Visual Studio is installed in a NON-STANDARD location (e.g. D:\Program Files\vis).
REM
REM Why this exists:
REM   On such installs, vcvarsall.bat does NOT populate VCTargetsPath, so MSBuild
REM   (invoked by node-gyp to compile native modules like node-pty) fails with:
REM       error MSB8020: cannot find build tools for v143 / v143 platform toolset
REM   even though the v143 toolset is fully installed.
REM
REM   Setting VCTargetsPath to the v170 (VS 2022) MSBuild VC targets folder makes
REM   MSBuild resolve the v143 toolset correctly.
REM
REM Adjust VS_INSTALL / VCTARGETS below if your paths differ.
REM ============================================================================

setlocal

set "VS_INSTALL=D:\Program Files\vis"
set "VCTARGETS=%VS_INSTALL%\MSBuild\Microsoft\VC\v170\"

if not exist "%VS_INSTALL%\VC\Auxiliary\Build\vcvarsall.bat" (
  echo [ERROR] vcvarsall.bat not found under "%VS_INSTALL%".
  echo         Edit VS_INSTALL in this script to point at your Visual Studio install.
  exit /b 1
)

echo [info] Initializing MSVC x64 environment from "%VS_INSTALL%"...
call "%VS_INSTALL%\VC\Auxiliary\Build\vcvarsall.bat" x64
if errorlevel 1 (
  echo [ERROR] vcvarsall.bat failed.
  exit /b 1
)

REM The critical fix for non-standard VS installs:
set "VCTargetsPath=%VCTARGETS%"
set "GYP_MSVS_OVERRIDE_PATH=%VS_INSTALL%"
set "GYP_MSVS_VERSION=2022"

echo [info] VCTargetsPath=%VCTargetsPath%
echo [info] VCToolsVersion=%VCToolsVersion%
echo [info] Running: npx nx run rapid-cmi5-electron:make %*
echo.

call npx nx run rapid-cmi5-electron:make %*
exit /b %ERRORLEVEL%

