# SnapToPC — R7.8.3

- 로컬 프로젝트: `C:\python_workspace\snaptopc`
- 서비스: https://munjojung.github.io/snaptopc/
- 기준 릴리스: R7.8.3 (2026-12-15)

## 시스템 동작 구조 (System Architecture)

SnapToPC는 PeerJS와 WebRTC를 기반으로 여러 대의 휴대폰에서 촬영한 사진과 동영상을 한 대의 PC로 전송하는 웹 애플리케이션입니다.

동일 Wi-Fi 환경뿐 아니라 LTE/5G 외부망에서도 TURN 서버를 이용하여 연결할 수 있도록 지원합니다.

PC에서 TURN 설정을 활성화하면 접속 정보가 QR 코드에 자동으로 포함되므로, 휴대폰에서는 별도의 TURN 설정 없이 QR 코드 스캔만으로 연결을 시도할 수 있습니다.

### 1. 전체 시스템 동작 흐름 (System Workflow)

```mermaid

flowchart TD

    A["PC · SnapToPC 실행"] --> B{"외부망 TURN 활성화?"}

    B -->|OFF| C["연결 코드만 포함한 QR 생성"]

    B -->|ON| D["TURN URL / Username / Credential"]

    D --> E["TURN 정보 Base64 인코딩"]

    E --> F["연결 코드 + TURN 정보 QR 생성"]

    C --> G["휴대폰 QR 코드 스캔"]

    F --> G

    G --> H{"TURN 정보 포함 여부"}

    H -->|없음| I["STUN 기반 연결 설정"]

    H -->|있음| J["TURN 정보 자동 디코딩"]

    J --> K["세션 메모리에 TURN 정보 저장"]

    K --> L["브라우저 주소창에서 TURN 정보 제거"]

    L --> M["STUN + TURN 연결 설정"]

    I --> N["PeerJS / WebRTC 연결 협상"]

    M --> N

    N --> O{"연결 경로 선택"}

    O -->|직접 연결| P["P2P 직접 전송"]

    O -->|TURN 중계 연결| Q["TURN 서버 중계 전송"]

    P --> R["PC에서 사진 및 동영상 수신"]

    Q --> R

    R --> S["선택 폴더 자동 저장 또는 수동 저장"]

    classDef pc fill:#4338ca,color:#fff,stroke:#6366f1

    classDef phone fill:#0369a1,color:#fff,stroke:#0ea5e9

    classDef transfer fill:#047857,color:#fff,stroke:#10b981

    classDef security fill:#92400e,color:#fff,stroke:#f59e0b

    class A,B,C,D,E,F pc

    class G,H,I,J,M phone

    class K,L security

    class N,O,P,Q,R,S transfer

```

### 2. 시스템 아키텍처 (Network Architecture)

```mermaid

flowchart LR

    subgraph Mobile["휴대폰 · Mobile Devices"]

        M1["Smartphone 1"]

        M2["Smartphone 2"]

        M3["Smartphone N"]

    end

    subgraph Network["Network Infrastructure"]

        PS["PeerJS Signaling Server"]

        ST["STUN Server"]

        TU["TURN Relay Server"]

    end

    subgraph PC["PC · Receiver"]

        P["SnapToPC Receiver"]

        S["Local File Storage"]

        P --> S

    end

    M1 -.->|Signaling| PS

    M2 -.->|Signaling| PS

    M3 -.->|Signaling| PS

    PS -.-> P

    M1 -.-> ST

    M2 -.-> ST

    M3 -.-> ST

    P -.-> ST

    M1 -->|Direct P2P| P

    M2 -->|Direct P2P| P

    M1 -->|Relay if needed| TU

    M2 -->|Relay if needed| TU

    M3 -->|Relay if needed| TU

    TU --> P

    classDef mobile fill:#0369a1,color:#fff,stroke:#0ea5e9

    classDef network fill:#475569,color:#fff,stroke:#94a3b8

    classDef receiver fill:#047857,color:#fff,stroke:#10b981

    class M1,M2,M3 mobile

    class PS,ST,TU network

    class P,S receiver

```

- PeerJS Signaling Server: WebRTC 연결 협상을 위한 시그널링 처리

- STUN Server: NAT 환경에서 연결 후보 주소 확인

- TURN Server: 직접 연결이 어려운 경우 미디어 데이터 중계

- WebRTC DataChannel: 사진 및 동영상 파일 전송 및 원격 촬영 명령
- WebRTC MediaConnection: 선택한 휴대폰의 실시간 영상 프리뷰 (파일 전송과 별도 연결)
- File System Access API: PC 수신 폴더 선택 및 직접 저장

- IndexedDB: 휴대폰의 오프라인 전송 대기열 관리

- Local Storage: 사용자 설정 및 언어 설정 보관

### 3. TURN ON/OFF 동작 비교

| 구분 | TURN OFF | TURN ON |

|---|---|---|

| 동일 Wi-Fi 연결 | 지원 | 지원 |

| LTE/5G 외부망 연결 | 네트워크 환경에 따라 가능 | TURN 중계 지원 |

| STUN 서버 사용 | 사용 | 사용 |

| TURN 서버 사용 | 미사용 | 필요 시 사용 |

| QR 연결 코드 포함 | 포함 | 포함 |

| QR TURN URL 포함 | 미포함 | 유효한 설정 및 QR 포함 선택 시 |

| QR Username 포함 | 미포함 | QR 포함 선택 시 |

| QR Credential 포함 | 미포함 | QR 포함 선택 시 |

| 휴대폰 TURN 수동 설정 | 불필요 | 불필요 |

| 직접 P2P 전송 | 지원 | 지원 |

| TURN 중계 전송 | 미지원 | 지원 |

TURN을 활성화하더라도 모든 데이터가 반드시 TURN 서버를

통과하는 것은 아닙니다.

WebRTC는 ICE 연결 협상을 통해 사용 가능한 연결 경로를

선택하며, 직접 연결이 어려운 경우 TURN 서버를 이용합니다.

### 4. QR 코드 자동 설정 (Automatic TURN Configuration)

#### TURN OFF

QR 코드에는 PC 연결 코드만 포함됩니다.

```text

https://munjojung.github.io/snaptopc/?room=Z9PZT

```

#### TURN ON 및 QR에 외부망(TURN) 설정 포함 선택

QR 코드에는 연결 코드와 Base64로 인코딩된 TURN 접속 정보가

포함됩니다.

```text

https://munjojung.github.io/snaptopc/?room=Z9PZT&turn=TOKEN

```

TOKEN에는 다음 정보가 포함됩니다.

```json

{

  "u": "TURN Server URL",

  "n": "TURN Username",

  "c": "TURN Credential"

}

```

휴대폰에서 QR 코드를 스캔하면 다음 작업이 자동으로 수행됩니다.

1. URL에서 연결 코드 추출

2. TURN 접속 정보 추출 및 디코딩

3. TURN 설정을 세션 메모리에 저장

4. 브라우저 주소창에서 TURN 정보 제거

5. STUN 및 TURN ICE 서버 설정

6. PeerJS/WebRTC 연결 자동 시도

7. 연결 성공 후 사진 및 동영상 전송

TURN 정보 제거 후 주소창에는 다음 주소만 남습니다.

```text

https://munjojung.github.io/snaptopc/?room=Z9PZT

```

### 5. 연결 및 파일 전송 시퀀스 (Sequence Diagram)

```mermaid

sequenceDiagram

    participant PC as PC Receiver

    participant QR as QR Code

    participant PH as Smartphone

    participant PS as PeerJS Server

    participant TS as TURN Server

    PC->>PC: Configure and enable TURN

    PC->>QR: Generate room code + TURN token

    PH->>QR: Scan QR code

    QR-->>PH: Room code + TURN token

    PH->>PH: Decode TURN configuration

    PH->>PH: Store configuration in memory

    PH->>PH: Remove TURN token from URL

    PC->>PS: Register receiver

    PH->>PS: Request connection

    PS-->>PC: Connection signaling

    PS-->>PH: Connection signaling

    Note over PC,PH: WebRTC ICE negotiation

    alt Direct P2P connection selected

        PH->>PC: Establish DataChannel

        PH->>PC: Transfer photos and videos

    else TURN relay connection selected

        PH->>TS: Establish relayed connection

        TS->>PC: Relay WebRTC traffic

        PH->>TS: Transfer encrypted media data

        TS->>PC: Relay media data

    end

    PC-->>PH: Transfer acknowledgement

    PC->>PC: Save received media locally

```

### 6. 외부망 LTE/5G 사용 방법

#### PC 설정

1. SnapToPC 웹사이트에 접속합니다.

2. 노트북/PC 수신 모드를 선택합니다.

3. 외부망(TURN) 설정창을 엽니다.

4. 유효한 TURN Server URL, Username, Credential을 입력합니다.

5. TURN을 활성화합니다.

6. 저장 및 적용 버튼을 누릅니다.

7. TURN 정보가 포함된 QR 코드가 생성됩니다.

#### 휴대폰 설정

1. 휴대폰의 Wi-Fi를 끕니다.

2. LTE 또는 5G 모바일 데이터를 활성화합니다.

3. PC 화면의 QR 코드를 스캔합니다.

4. SnapToPC 휴대폰 모드가 실행됩니다.

5. TURN 설정이 자동으로 적용됩니다.

6. PC 연결이 완료될 때까지 기다립니다.

7. 사진이나 동영상을 촬영하여 전송합니다.

외부망 접속을 위해서는 휴대폰에서 접근 가능한 공개 HTTPS

주소와 유효한 TURN 인증 정보가 필요합니다.

### 7. 보안 및 개인정보 보호 (Security and Privacy)

- TURN 인증 정보는 URL Query Parameter가 아닌

  URL Fragment(`#turn=TOKEN`)에 포함합니다.

- URL Fragment는 일반적인 HTTP 요청을 통해 웹 서버에

  전달되지 않습니다.

- 휴대폰에서 TURN 정보를 읽은 후 주소창에서 제거합니다.

- 휴대폰의 QR 기반 TURN 정보는 세션 메모리에만 보관합니다.

- TURN을 비활성화하면 새로 생성되는 QR 코드에서

  TURN 정보가 제거됩니다.

- 사진 및 동영상은 WebRTC DataChannel을 통해 암호화되어

  전송됩니다.

- TURN 서버는 WebRTC 트래픽을 중계하며, 별도의 미디어

  저장 서버로 사용하지 않습니다.

- 수신된 파일은 PC의 로컬 저장소에 저장할 수 있습니다.

> [!WARNING]

> Base64는 암호화 기술이 아닙니다.

> QR 코드 또는 원본 접속 URL을 확보한 사람은 TURN 인증 정보를

> 확인할 수 있습니다.

>

> QR 코드는 신뢰할 수 있는 사용자에게만 공유하고,

> 유효기간이 짧은 TURN 인증 정보를 사용하는 것을 권장합니다.

>

> URL Fragment도 브라우저에서 실행되는 JavaScript가 접근할

> 수 있으므로 완전한 인증 정보 보호 수단은 아닙니다.

### 8. 오프라인 전송 지원 (Offline Transfer)

R7.8 이후 앱 자체의 오프라인 실행 및 캐싱은 17장을 참고합니다.

```mermaid

flowchart TD

    A["사진 또는 동영상 촬영"] --> B{"PC 연결 상태"}

    B -->|연결됨| C["WebRTC 파일 전송"]

    B -->|미연결| D["IndexedDB 임시 저장"]

    D --> E["오프라인 전송 대기열"]

    E --> F{"PC 연결 복구?"}

    F -->|아니오| E

    F -->|예| C

    C --> G{"수신 확인 ACK"}

    G -->|성공| H["전송 완료 및 대기열 정리"]

    G -->|실패| D

    H --> I["PC 로컬 파일 저장 (별도 성공 확인)"]

```

휴대폰이 PC에 연결되지 않은 상태에서도 사진과 동영상을

촬영할 수 있습니다.

촬영한 미디어는 IndexedDB에 임시 저장되며, PC와의 연결이

복구되면 전송 대기열의 파일을 전송합니다.

### 9. 한글 및 영어 지원 (Bilingual Support)

SnapToPC는 한국어와 영어 인터페이스를 지원합니다.

- 초기 모드 선택 화면

- PC 수신 화면

- 휴대폰 촬영 및 전송 화면

- 연결 상태 및 오류 메시지

- QR 코드 및 TURN 설정 안내

- PWA 설치 안내 모달

- 파일 전송 진행률

- 오프라인 전송 대기열

- 토스트 알림 및 입력 안내

언어 설정은 브라우저에 저장되며 다음 접속 시 복원됩니다.

언어 변경은 기존 WebRTC 연결과 파일 전송 상태를

유지하도록 설계되어 있습니다.

### 10. 운영상 참고 사항 (Operational Notes)

- TURN 설정을 변경하면 PC의 PeerJS 연결이 재설정될 수 있습니다.

- 기존 휴대폰 연결이 끊어질 경우 새로운 QR 코드로 재접속합니다.

- 휴대폰을 새로고침하면 세션 메모리의 TURN 정보가 사라지므로

  QR 코드를 다시 스캔해야 합니다.

- TURN 서버의 인증 정보가 만료되면 새로운 인증 정보를

  발급받아 PC 설정을 갱신해야 합니다.

- TURN 서버의 대역폭과 사용량에 따라 비용이 발생할 수 있습니다.

- 실제 TURN 중계 여부는 WebRTC ICE Candidate Pair 정보를

  통해 확인할 수 있습니다.

### 11. 초기 TURN 기능 검증 기록 (기존 기록)

| 검증 항목 | 상태 |

|---|---|

| JavaScript 문법 검사 | PASS |

| TURN QR 생성 로직 수정 | 완료 |

| 휴대폰 TURN 자동 적용 로직 수정 | 완료 |

| 한글/영어 지원 | 구현 완료 |

| 실제 QR 스캔 테스트 | 검증 필요 |

| 실제 LTE/5G 연결 테스트 | 검증 필요 |

| TURN Relay Candidate 확인 | 검증 필요 |

| 사진 및 동영상 전송 회귀 테스트 | 검증 필요 |

실제 외부망 연결 성공 여부는 TURN 서버의 가용성,

인증 정보의 유효성 및 네트워크 환경에 따라 달라질 수 있습니다.

### 12. 최신 기능 및 사용 방법 (R7.8.3)

#### PC 수신 및 원격 촬영

1. PC에서 수신 모드를 실행하고 QR 코드를 표시합니다.
2. Chrome 또는 Edge에서 **폴더 선택**을 눌러 `C:\Users\Quito\Pictures\snap2pc`를 최초 한 번 선택합니다.
3. 휴대폰에서 QR 코드를 스캔하고 카메라 및 마이크 사용을 허용합니다.
4. 연결된 기기 목록에서 원하는 휴대폰을 선택합니다. 실시간 카메라 공유 기본값은 ON입니다.
5. 프리뷰를 보면서 카메라 전환, 사진 찍기, 5초 뒤 사진 찍기 또는 동영상 촬영을 실행합니다.
6. 수신 완료 시 자동 저장 옵션이 켜져 있으면 선택한 폴더에 저장합니다. 수신 목록에서 저장 결과를 확인합니다.

PC 화면은 좌측 연결 기기 및 원격 프리뷰, 우측 수신 미디어 및 이벤트 로그로 구성됩니다. 기기 이름, 카메라 방향 및 연결 상태는 한 줄로 표시합니다.

#### 실시간 프리뷰 및 고속 카메라 전환

- 사진·동영상 파일 전송용 DataChannel과 영상 프리뷰용 MediaConnection을 분리합니다.
- 휴대폰에서 공유를 끄거나 PC에서 프리뷰를 중지할 수 있습니다.
- 전·후면 전환 시 기존 마이크와 WebRTC 연결을 재사용하고 `RTCRtpSender.replaceTrack()`으로 영상 트랙을 교체합니다. 실패 시 재연결 방식으로 복구를 시도합니다.
- 녹화 또는 타이머 촬영 중 카메라 전환을 제한합니다.
- 실제 카메라 초기화 시간은 기기와 브라우저에 따라 달라집니다.

#### 5초 타이머 사진 촬영

```mermaid
sequenceDiagram
    participant PC as PC Receiver
    participant PH as Smartphone
    PC->>PH: timedPhoto 명령
    PH->>PH: 5초 타이머 시작
    loop 카운트다운 5 → 4 → 3 → 2 → 1
        PH->>PH: 영상 중앙 숫자 표시
        PH-->>PC: photoTimerState
        PC->>PC: 영상 중앙 숫자 표시
    end
    alt 촬영 완료
        PH->>PH: 숫자 제거 및 사진 촬영
        PH->>PC: 사진 전송
        PC->>PC: 선택 폴더 저장
    else 촬영 취소
        PH->>PH: 타이머 종료 및 숫자 제거
        PH-->>PC: 타이머 종료 상태
    end
```

- 휴대폰에서도 직접 5초 타이머를 시작하거나 취소할 수 있습니다.
- 타이머는 휴대폰에서 실행하며 PC 원격 촬영 시 상태를 PC에 전달합니다.
- R7.6은 영상 중앙에 흰색 숫자와 반투명 원형 배경을 표시합니다. 숫자는 별도 UI 레이어이므로 저장 사진에 포함되지 않습니다.
- 중복 타이머 실행을 방지하며 촬영 또는 취소 시 표시를 제거합니다.
- 휴대폰에서 직접 시작한 타이머의 PC 동기화는 현재 소스에서 확인되지 않습니다. PC 카운트다운은 PC에서 요청한 원격 타이머 상태를 기준으로 표시합니다.

### 13. PC 저장 및 휴대폰 대기열 정책

| 항목 | 최신 동작 |
|---|---|
| 기본 수신 폴더 표시 | `C:\Users\Quito\Pictures\snap2pc` |
| 실제 폴더 지정 | 최초 폴더 선택 필요 (웹 보안 정책) |
| 폴더 기억 | 별도 IndexedDB `SnapToPC_PC_Settings`에 디렉터리 핸들 저장 |
| 쓰기 권한 | 브라우저 정책에 따라 재선택 필요 가능 |
| 동일 파일명 | `_1`, `_2` 등으로 충돌 방지 |
| 저장 확인 | 쓰기 완료 및 파일 크기 확인 |
| 저장 실패 | 현재 수신 목록에서 재저장 가능 |
| API 미지원 브라우저 | 기존 다운로드 방식 사용 |
| 휴대폰 자동 다운로드 | 사용하지 않음 (Safari 다운로드 확인창 방지) |
| 휴대폰 수동 저장 | 최근 파일 저장 기능 사용 |
| 오프라인 대기열 | IndexedDB 사용, 누락된 object store 복구 지원 |

기본 경로는 초기 표시값이며 웹페이지가 해당 Windows 경로에 자동으로 접근하는 것은 아닙니다. 폴더 미선택 또는 권한 부족 시 직접 저장이 실패할 수 있습니다. P2P 수신 ACK와 실제 디스크 저장 성공은 별개입니다. PC 페이지를 닫으면 현재 수신 목록은 유지되지 않으므로 저장 실패 파일은 종료 전에 재저장합니다. 파일명 충돌 방지는 콘텐츠 해시 기반 중복 검출과 다릅니다.

### 14. 릴리스 변경 이력 (2026-12-15)

| 버전 | 주요 변경 내역 |
|---|---|
| R7 이전 | QR 자동 연결, QR 생성 및 원격 촬영·다운로드 보완 |
| R5 | 휴대폰 자동 다운로드 제거, 명시적 최근 파일 저장 |
| R6 | IndexedDB 버전 및 누락 object store 복구 |
| R7 | 실시간 프리뷰, 원격 카메라 전환, PC 5:7 화면 구성 |
| R7.1 | 실시간 카메라 공유 기본값 ON |
| R7.2 | PC 수신 폴더 선택, 직접 저장, 폴더 기억, 파일명 충돌 방지 |
| R7.3 | 기본 수신 폴더 표시 지정, 권한 안내 및 관련 버튼 간소화 |
| R7.4 | replaceTrack 기반 고속 카메라 전환, 마이크 재사용 및 복구 |
| R7.5 | 5초 타이머 사진 촬영, 취소 및 중복 실행 방지 |
| R7.8.3 | PC·휴대폰 영상 중앙 대형 카운트다운 오버레이 |

| R7.7 | 카메라 방향, 프리뷰 및 TURN 관련 KO/EN 표시 수정 |
| R7.8 | Offline First PWA, Service Worker 및 CDN 캐싱, 오프라인 연결 재시도 제한 |
| R7.8.1 | 미완료 연결 목록 제외 및 45초 정리, 온라인 최신 HTML 우선 |
| R7.8.2 | 프리뷰 상태 갱신, 자동 복구 및 ICE 진단 로그 |
| R7.8.3 | 실제 데이터/영상 ICE 연결 경로 개별 표시, 2초 간격 조회 |

### 15. 최신 검증 상태

| 항목 | 상태 |
|---|---|
| R6 IndexedDB 복구 | 사용자 정상 동작 확인 |
| R7.1 자동 프리뷰 | 사용자 정상 동작 확인 |
| R7.4 카메라 전환 및 촬영·저장 | 사용자 수용시험 6/6 PASS |
| R7.5 5초 타이머 촬영 | 사용자 정상 동작 확인 |
| R7.6 JavaScript 문법 및 ZIP 무결성 | PASS (개발 기록) |
| R7.6 양쪽 영상 중앙 숫자 표시 및 취소 | 실제 기기 검증 필요 |
| R7.6 저장 사진 숫자 미포함 | 실제 기기 검증 필요 |
| R7.8.2 연결·프리뷰 복구 | 사용자 수용시험 5/5 PASS |
| R7.8 오프라인 재실행 및 대기열 복구 | 실제 기기 검증 기록 없음 |
| R7.8.3 연결 경로 표시 | 소스 확인, 실제 네트워크 검증 기록 없음 |
| 최신 LTE/5G TURN 중계 실측 | 확인 기록 없음 |

### 16. 배포 및 운영

- 배포 패키지: `SnapToPC_R7_8_3_connection_route.zip`.
- 배포 파일: `index.html`, `sw.js`, `manifest.webmanifest`, `icon.svg` (모두 저장소 루트에 반영).
- PC와 휴대폰에서 R7.8.3 표시를 확인합니다. 온라인에서 기존 화면을 닫고 다시 접속합니다. PC에서는 Ctrl+F5도 시도할 수 있습니다.
- 전송 대기 자료가 있으므로 사이트 데이터 및 IndexedDB를 삭제하지 않습니다.
- 최신 GitHub Pages 배포 상태는 별도 확인이 필요합니다.

```powershell
cd C:\python_workspace\snaptopc
git diff --check
git add -- index.html sw.js manifest.webmanifest icon.svg README.md USER_MANUAL_KO.md USER_MANUAL_EN.md
git commit -m "Update SnapToPC R7.8.3 release and documentation"
git push origin main
```

### 17. Offline First 및 연결 복구

최초 온라인 실행 시 Service Worker가 HTML, manifest, icon 및 Tailwind CSS, PeerJS, QRCode.js CDN 응답을 캐싱합니다. 외부 라이브러리는 로컬 번들이 아닙니다. 설치 및 캐싱 성공 후 오프라인 재실행을 지원하도록 설계되었습니다. 온라인 탐색은 네트워크 우선(4초 제한), 실패 시 캐시로 대체합니다. 브라우저 캐시 삭제·퇴거 또는 최초 캐싱 실패 시 오프라인 실행은 보장되지 않습니다.

PC 미연결 상태에서도 촬영하고 IndexedDB 대기열에 보관합니다. 인터넷 단절 시 연결 시도를 제한하고 복구 후 재연결합니다. R7.8.1은 미완료 연결을 목록에서 제외하고 45초 후 정리하며, R7.8.2는 프리뷰 상태 갱신 및 복구와 ICE 진단을 보강합니다. 실제 저장 완료 여부는 별도 확인합니다.

### 18. 실제 연결 경로 및 트래픽

R7.8.3은 선택된 휴대폰의 파일 전송/제어와 실시간 프리뷰 연결을 각각 `RTCPeerConnection.getStats()`로 2초마다 조회합니다. 선택된 ICE 후보 쌍을 확인하며 연결 정책은 변경하지 않습니다.

| 후보 쌍 | 표시 (KO / EN) |
|---|---|
| host / host | 로컬 직접 연결 / Local Direct |
| relay 포함 | TURN Relay |
| host, srflx, prflx 조합 (host/host 제외) | STUN/P2P 직접 연결 / STUN/P2P Direct |
| 확인 불가 | 확인 중 / 미확인 / Checking / Unknown |
| 프리뷰 비활성 | 꺼짐 / Off |

Host 후보는 Wi-Fi와 유선 LAN을 구별하지 않습니다. TURN ON은 중계 강제가 아니며 ICE 후보 검사는 병렬로 진행될 수 있습니다. QR에 TURN 정보를 포함하려면 별도 체크박스를 선택해야 합니다. TURN 없는 QR은 휴대폰의 이전 TURN 설정을 자동 해제하지 않습니다.

| 전송 방식 | 미디어 경로 | 100 MB 파일의 서버 처리량 |
|---|---|---|
| 로컬 직접 | 로컬 네트워크 | 외부 미디어 0 MB |
| STUN/P2P | 단말 간 직접 | STUN 미디어 0 MB |
| TURN | 중계 서버 경유 | 수신 100 + 송신 100 = 200 MB |

STUN은 주소 확인용이며 미디어를 중계하지 않습니다. TURN 서버 처리량은 양방향 합계이며 휴대폰 송신량이 두 배가 된다는 뜻은 아닙니다. 2 Mbps 프리뷰 1시간은 약 900 MB 송신, 단일 TURN 서버의 수신·송신 합계 약 1.8 GB입니다(오버헤드 제외, 이론값). 시그널링과 후보 확인 트래픽은 별도이며 과금은 사업자 정책에 따릅니다. TURN 연결 시 프리뷰 품질 자동 제한은 향후 제안이며 현재 구현되지 않았습니다.
