@echo off
REM DealTicket - Automatic Supabase + Vercel Setup
REM This script will guide you through setting up the connection

echo.
echo ========================================
echo DealTicket - Database Connection Setup
echo ========================================
echo.

REM Check if Vercel CLI is installed
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Vercel CLI not found. Installing...
    npm install -g vercel
)

echo.
echo STEP 1: Open Supabase to create a new project
echo.
echo Go to: https://app.supabase.com
echo Click "New Project" and follow these steps:
echo   1. Project Name: dealticket-prod
echo   2. Password: Create and SAVE IT
echo   3. Region: Asia Pacific (ap-south-1)
echo   4. Wait 2-3 minutes for creation
echo.
echo Press ENTER once your project is created...
pause

echo.
echo STEP 2: Getting your credentials
echo.
echo Go to Settings ^> API in your Supabase project
echo You'll see "Project URL" and "Anon Key"
echo Copy both values and keep them ready
echo.
echo Press ENTER when you're ready to add them to Vercel...
pause

echo.
echo STEP 3: Adding to Vercel
echo.
echo Running: vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_URL

echo.
echo Running: vercel env add VITE_SUPABASE_ANON_KEY
vercel env add VITE_SUPABASE_ANON_KEY

echo.
echo STEP 4: Redeploy on Vercel
echo.
echo Running: vercel --prod
vercel --prod

echo.
echo STEP 5: Setup database schema
echo.
echo Go to your Supabase project
echo Click SQL Editor ^> New Query
echo Open this file: supabase\migrations\20260623175531_create_tickets_and_feedback.sql
echo Paste it into SQL Editor and click Run
echo.
echo Press ENTER once schema is set up...
pause

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Your site should now be working at:
echo https://deal-ticket.vercel.app/
echo.
echo Test it: Fill a form and submit
echo.
pause
