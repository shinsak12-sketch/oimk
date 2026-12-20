# 가입·로그인 요청을 차례로 보내 응답을 눈으로 확인하는 점검용 묶음. 개발 서버(npm run dev)가 떠 있어야 함
set -e
B=${BASE:-http://localhost:3000}/api; J=$(mktemp); rm -f $J
E="tester$RANDOM@example.co.kr"
post(){ curl -s -b $J -c $J -H 'content-type: application/json' -X ${3:-POST} $B$1 -d "$2"; echo; }
echo "1 도메인 불일치"; post /auth/email-code '{"email":"a@gmail.com"}'
echo "2 발송"; R=$(post /auth/email-code "{\"email\":\"$E\"}"); echo $R; CODE=$(echo $R | sed 's/.*devCode":"\([0-9]*\).*/\1/')
echo "3 틀린 번호"; post /auth/verify "{\"email\":\"$E\",\"code\":\"000000\"}"
echo "4 맞는 번호"; R=$(post /auth/verify "{\"email\":\"$E\",\"code\":\"$CODE\"}"); T=$(echo $R | sed 's/.*verifyToken":"\([^"]*\).*/\1/'); echo ${R:0:60}
echo "5 별명 확인"; curl -s "$B/auth/nickname-check?nickname=whale$RANDOM"; echo
N="고래$RANDOM"
echo "6 약한 비밀번호"; post /auth/signup "{\"verifyToken\":\"$T\",\"password\":\"abc\",\"realName\":\"김서연\",\"nickname\":\"$N\",\"workplaceId\":6,\"department\":\"고객지원팀\",\"consents\":[\"rules\",\"privacy\",\"disclosure\"]}"
echo "7 동의 누락"; post /auth/signup "{\"verifyToken\":\"$T\",\"password\":\"password12\",\"realName\":\"김서연\",\"nickname\":\"$N\",\"workplaceId\":6,\"department\":\"고객지원팀\",\"consents\":[\"rules\"]}"
echo "8 가입"; post /auth/signup "{\"verifyToken\":\"$T\",\"password\":\"password12\",\"realName\":\"김서연\",\"nickname\":\"$N\",\"workplaceId\":6,\"department\":\"고객지원팀\",\"consents\":[\"rules\",\"privacy\",\"disclosure\"]}" | head -c 200; echo
echo "9 같은 값 재사용"; post /auth/signup "{\"verifyToken\":\"$T\",\"password\":\"password12\",\"realName\":\"김서연\",\"nickname\":\"x$N\",\"workplaceId\":6,\"department\":\"고객지원팀\",\"consents\":[\"rules\",\"privacy\",\"disclosure\"]}"
echo "10 내 정보"; curl -s -b $J $B/me | head -c 160; echo
echo "11 잠긴 테두리"; post /me '{"frame":"frame"}' PATCH
echo "12 설정 변경"; post /me '{"rankHidden":true}' PATCH | grep -o '"rankHidden":[a-z]*'
echo "13 로그아웃 후"; post /auth/logout '{}'; curl -s -b $J $B/me; echo
echo "14 틀린 비밀번호"; post /auth/login "{\"email\":\"$E\",\"password\":\"wrong\"}"
echo "15 로그인"; post /auth/login "{\"email\":\"$E\",\"password\":\"password12\"}" | head -c 80; echo
echo "16 가입된 메일로 재발송"; post /auth/email-code "{\"email\":\"$E\"}"
echo "17 다른 출처"; curl -s -H 'origin: https://evil.example' -H 'content-type: application/json' -X POST $B/auth/logout -d '{}'; echo
