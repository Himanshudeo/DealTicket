# Auto-Setup Script for DealTicket

param(
    [string]$SupabaseUrl,
    [string]$SupabaseAnonKey
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "DealTicket - Automatic Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# If no parameters provided, prompt user
if (-not $SupabaseUrl) {
    Write-Host "Enter your Supabase Project URL (from Settings > API):" -ForegroundColor Yellow
    Write-Host "Example: https://piizfkymzsrhlcvrrghm.supabase.co" -ForegroundColor Gray
    $SupabaseUrl = Read-Host "URL"
}

if (-not $SupabaseAnonKey) {
    Write-Host ""
    Write-Host "Enter your Supabase Anon Key (from Settings > API):" -ForegroundColor Yellow
    Write-Host "Example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." -ForegroundColor Gray
    $SupabaseAnonKey = Read-Host "Key"
}

# Validate inputs
if (-not $SupabaseUrl -or -not $SupabaseAnonKey) {
    Write-Host "❌ URL and Key are required!" -ForegroundColor Red
    exit 1
}

if (-not $SupabaseUrl.StartsWith("https://")) {
    Write-Host "❌ URL must start with https://" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Credentials provided:" -ForegroundColor Green
Write-Host "   URL: $($SupabaseUrl.Substring(0, 30))..." -ForegroundColor Green
Write-Host "   Key: $($SupabaseAnonKey.Substring(0, 30))..." -ForegroundColor Green
Write-Host ""

# Check if Vercel CLI is installed
Write-Host "[1/4] Checking Vercel CLI..." -ForegroundColor Cyan
vercel --version | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Installing Vercel CLI..." -ForegroundColor Yellow
    npm install -g vercel
}
Write-Host "✅ Vercel CLI ready" -ForegroundColor Green
Write-Host ""

# Add environment variables to Vercel
Write-Host "[2/4] Adding environment variables to Vercel..." -ForegroundColor Cyan
Write-Host "Setting VITE_SUPABASE_URL..." -ForegroundColor Yellow
vercel env add VITE_SUPABASE_URL production preview development <<< "$SupabaseUrl"

Write-Host "Setting VITE_SUPABASE_ANON_KEY..." -ForegroundColor Yellow
vercel env add VITE_SUPABASE_ANON_KEY production preview development <<< "$SupabaseAnonKey"

Write-Host "✅ Environment variables added" -ForegroundColor Green
Write-Host ""

# Redeploy
Write-Host "[3/4] Redeploying to Vercel..." -ForegroundColor Cyan
vercel --prod --token $env:VERCEL_TOKEN
Write-Host "✅ Redeployed successfully" -ForegroundColor Green
Write-Host ""

# Create .env.local for local development
Write-Host "[4/4] Creating .env.local for local development..." -ForegroundColor Cyan
$envContent = "VITE_SUPABASE_URL=$SupabaseUrl`nVITE_SUPABASE_ANON_KEY=$SupabaseAnonKey"
Set-Content -Path ".\.env.local" -Value $envContent
Write-Host "✅ .env.local created" -ForegroundColor Green
Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Go to Supabase: https://app.supabase.com" -ForegroundColor White
Write-Host "2. Click SQL Editor > New Query" -ForegroundColor White
Write-Host "3. Open: supabase/migrations/20260623175531_create_tickets_and_feedback.sql" -ForegroundColor White
Write-Host "4. Paste and click Run" -ForegroundColor White
Write-Host ""
Write-Host "5. Test your site:" -ForegroundColor Cyan
Write-Host "   https://deal-ticket.vercel.app/" -ForegroundColor Cyan
Write-Host ""
Write-Host "6. Local development:" -ForegroundColor Cyan
Write-Host "   npm run dev" -ForegroundColor Cyan
Write-Host ""
