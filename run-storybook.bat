@echo off
set NG_CLI_ANALYTICS=ci
call npm run storybook > storybook.log 2>&1
