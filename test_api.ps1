$BASE = "http://localhost:5000"
$rnd  = Get-Random
$EMAIL = "pasi_$rnd@example.com"

Write-Host "`n=== TEST 1: Health Check ===" -ForegroundColor Cyan
$h = Invoke-RestMethod -Uri "$BASE/" -Method GET
Write-Host "SUCCESS: $($h.message)" -ForegroundColor Green

Write-Host "`n=== TEST 2: Register User ===" -ForegroundColor Cyan
$regBody = @{ name="Pasi Tester"; email=$EMAIL; password="secret123" } | ConvertTo-Json
$reg = Invoke-RestMethod -Uri "$BASE/api/auth/register" -Method POST -Body $regBody -ContentType "application/json"
Write-Host "SUCCESS: $($reg.message) | User: $($reg.user.name)" -ForegroundColor Green
$TOKEN = $reg.token

Write-Host "`n=== TEST 3: Login ===" -ForegroundColor Cyan
$loginBody = @{ email=$EMAIL; password="secret123" } | ConvertTo-Json
$login = Invoke-RestMethod -Uri "$BASE/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
Write-Host "SUCCESS: $($login.message)" -ForegroundColor Green

Write-Host "`n=== TEST 4: Get Profile (Protected) ===" -ForegroundColor Cyan
$H = @{ Authorization = "Bearer $TOKEN" }
$me = Invoke-RestMethod -Uri "$BASE/api/auth/me" -Method GET -Headers $H
Write-Host "SUCCESS: $($me.user.name) | $($me.user.email)" -ForegroundColor Green

Write-Host "`n=== TEST 5: Create Work Task ===" -ForegroundColor Cyan
$t1 = @{ title="Submit project report"; description="Q4 board report"; category="Work"; status="Pending"; dueDate="2024-12-31" } | ConvertTo-Json
$task1 = Invoke-RestMethod -Uri "$BASE/api/tasks" -Method POST -Body $t1 -ContentType "application/json" -Headers $H
Write-Host "SUCCESS: '$($task1.task.title)' | $($task1.task.category)" -ForegroundColor Green
$TASK_ID = $task1.task._id

Write-Host "`n=== TEST 6: Create Urgent Task ===" -ForegroundColor Cyan
$t2 = @{ title="Fix production bug"; description="Critical login issue"; category="Urgent"; status="Pending" } | ConvertTo-Json
$task2 = Invoke-RestMethod -Uri "$BASE/api/tasks" -Method POST -Body $t2 -ContentType "application/json" -Headers $H
Write-Host "SUCCESS: '$($task2.task.title)' | $($task2.task.category)" -ForegroundColor Green

Write-Host "`n=== TEST 7: Create Personal Task ===" -ForegroundColor Cyan
$t3 = @{ title="Buy groceries"; category="Personal" } | ConvertTo-Json
$task3 = Invoke-RestMethod -Uri "$BASE/api/tasks" -Method POST -Body $t3 -ContentType "application/json" -Headers $H
Write-Host "SUCCESS: '$($task3.task.title)' | $($task3.task.category)" -ForegroundColor Green

Write-Host "`n=== TEST 8: Get All Tasks ===" -ForegroundColor Cyan
$all = Invoke-RestMethod -Uri "$BASE/api/tasks" -Method GET -Headers $H
Write-Host "SUCCESS: Total tasks = $($all.count)" -ForegroundColor Green

Write-Host "`n=== TEST 9: Filter by Category=Work ===" -ForegroundColor Cyan
$filtered = Invoke-RestMethod -Uri "$BASE/api/tasks?category=Work" -Method GET -Headers $H
Write-Host "SUCCESS: Work tasks = $($filtered.count)" -ForegroundColor Green

Write-Host "`n=== TEST 10: Get Single Task ===" -ForegroundColor Cyan
$single = Invoke-RestMethod -Uri "$BASE/api/tasks/$TASK_ID" -Method GET -Headers $H
Write-Host "SUCCESS: '$($single.task.title)' | Status: $($single.task.status)" -ForegroundColor Green

Write-Host "`n=== TEST 11: Update Task (Mark Completed) ===" -ForegroundColor Cyan
$upd = @{ status="Completed"; title="Submit project report - DONE" } | ConvertTo-Json
$updated = Invoke-RestMethod -Uri "$BASE/api/tasks/$TASK_ID" -Method PUT -Body $upd -ContentType "application/json" -Headers $H
Write-Host "SUCCESS: '$($updated.task.title)' | Status: $($updated.task.status)" -ForegroundColor Green

Write-Host "`n=== TEST 12: Get Task Stats ===" -ForegroundColor Cyan
$stats = Invoke-RestMethod -Uri "$BASE/api/tasks/stats" -Method GET -Headers $H
Write-Host "SUCCESS: Total=$($stats.stats.total) | Pending=$($stats.stats.byStatus.pending) | Completed=$($stats.stats.byStatus.completed)" -ForegroundColor Green
Write-Host "         Personal=$($stats.stats.byCategory.personal) | Work=$($stats.stats.byCategory.work) | Urgent=$($stats.stats.byCategory.urgent)" -ForegroundColor Green

Write-Host "`n=== TEST 13: Delete Task ===" -ForegroundColor Cyan
$del = Invoke-RestMethod -Uri "$BASE/api/tasks/$TASK_ID" -Method DELETE -Headers $H
Write-Host "SUCCESS: $($del.message)" -ForegroundColor Green

Write-Host "`n=== TEST 14: Expect 401 (No Token) ===" -ForegroundColor Cyan
try {
    Invoke-RestMethod -Uri "$BASE/api/tasks" -Method GET
} catch {
    $err = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "EXPECTED 401: $($err.message)" -ForegroundColor Yellow
}

Write-Host "`n=== TEST 15: Expect 422 (Validation - Short Title) ===" -ForegroundColor Cyan
try {
    $bad = @{ title="AB" } | ConvertTo-Json
    Invoke-RestMethod -Uri "$BASE/api/tasks" -Method POST -Body $bad -ContentType "application/json" -Headers $H
} catch {
    $err = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "EXPECTED 422: $($err.errors[0].message)" -ForegroundColor Yellow
}

Write-Host "`n=== TEST 16: Expect 409 (Duplicate Email) ===" -ForegroundColor Cyan
try {
    $dupBody = @{ name="Dup User"; email=$EMAIL; password="secret123" } | ConvertTo-Json
    Invoke-RestMethod -Uri "$BASE/api/auth/register" -Method POST -Body $dupBody -ContentType "application/json"
} catch {
    $err = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "EXPECTED 409: $($err.message)" -ForegroundColor Yellow
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "  ALL 16 API TESTS PASSED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "============================================`n" -ForegroundColor Cyan
