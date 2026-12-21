/*대중교통 노선 및 일정 관리 시스템 (Railway/Bus System)
   PostgreSQL Implementation Script*/

-- 0. 초기화 (DROP)
DROP VIEW IF EXISTS v_trip_timetable;
DROP VIEW IF EXISTS v_route_path;

DROP PROCEDURE IF EXISTS reserve_ticket(INT, INT, INT, INT, INT);
DROP PROCEDURE IF EXISTS cancel_ticket(INT);

DROP FUNCTION IF EXISTS route_ridership(INT, DATE, DATE);
DROP FUNCTION IF EXISTS trip_delay_minutes(INT);

DROP TABLE IF EXISTS trip_status_log;
DROP TABLE IF EXISTS ticket;
DROP TABLE IF EXISTS passenger;
DROP TABLE IF EXISTS trip_stop;
DROP TABLE IF EXISTS trip;
DROP TABLE IF EXISTS vehicle;
DROP TABLE IF EXISTS route_stop;
DROP TABLE IF EXISTS route;
DROP TABLE IF EXISTS station;
DROP TABLE IF EXISTS admin;

-- 1. DDL (테이블 생성)
-- 1) 관리자
CREATE TABLE admin (
  admin_id      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  admin_name    VARCHAR(50)  NOT NULL,
  phone_number  VARCHAR(20)  NOT NULL UNIQUE,
  admin_role    VARCHAR(30)  NOT NULL
);

-- 2) 정류장(역/버스정류장)
CREATE TABLE station (
  station_id    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  station_name  VARCHAR(100) NOT NULL,
  region        VARCHAR(100) NOT NULL,
  station_type  VARCHAR(20)  NOT NULL,
  CONSTRAINT chk_station_type
    CHECK (station_type IN ('RAIL_STATION', 'BUS_STOP'))
);

-- 3) 노선
CREATE TABLE route (
  route_id      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  route_name    VARCHAR(100) NOT NULL UNIQUE,
  route_type    VARCHAR(20)  NOT NULL,
  CONSTRAINT chk_route_type
    CHECK (route_type IN ('RAIL', 'BUS'))
);

-- 4) 노선_정류장 (노선의 경유 정류장 순서)
CREATE TABLE route_stop (
  route_stop_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  route_id      INT NOT NULL,
  station_id    INT NOT NULL,
  stop_order    INT NOT NULL,
  CONSTRAINT fk_route_stop_route
    FOREIGN KEY (route_id) REFERENCES route(route_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_route_stop_station
    FOREIGN KEY (station_id) REFERENCES station(station_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_stop_order
    CHECK (stop_order > 0),
  CONSTRAINT uq_route_stop_order
    UNIQUE (route_id, stop_order),
  CONSTRAINT uq_route_stop_station
    UNIQUE (route_id, station_id)
);

-- 5) 차량
CREATE TABLE vehicle (
  vehicle_id      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  vehicle_type    VARCHAR(20) NOT NULL,
  vehicle_number  VARCHAR(50) NOT NULL UNIQUE,
  total_capacity  INT NOT NULL,
  CONSTRAINT chk_vehicle_type
    CHECK (vehicle_type IN ('TRAIN', 'BUS')),
  CONSTRAINT chk_total_capacity
    CHECK (total_capacity > 0)
);

-- 6) 운행편 (특정 날짜 실제 운행)
CREATE TABLE trip (
  trip_id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  route_id      INT NOT NULL,
  vehicle_id    INT NOT NULL,
  service_date  DATE NOT NULL,
  depart_time   TIME NOT NULL,
  arrive_time   TIME NOT NULL,
  trip_status   VARCHAR(20) NOT NULL DEFAULT 'ON_TIME',
  delay_minutes INT NOT NULL DEFAULT 0,
  max_capacity  INT NOT NULL,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_trip_route
    FOREIGN KEY (route_id) REFERENCES route(route_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_trip_vehicle
    FOREIGN KEY (vehicle_id) REFERENCES vehicle(vehicle_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_trip_status
    CHECK (trip_status IN ('ON_TIME', 'DELAYED', 'CANCELLED', 'ENDED')),
  CONSTRAINT chk_delay_minutes
    CHECK (delay_minutes >= 0),
  CONSTRAINT chk_trip_times
    CHECK (arrive_time > depart_time),
  CONSTRAINT chk_max_capacity
    CHECK (max_capacity > 0)
);

-- 7) 운행편_정류장 (정류장별 도착/출발 기록)
CREATE TABLE trip_stop (
  trip_stop_id    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  trip_id         INT NOT NULL,
  station_id      INT NOT NULL,
  arrival_time    TIME NULL,
  departure_time  TIME NULL,
  CONSTRAINT fk_trip_stop_trip
    FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_trip_stop_station
    FOREIGN KEY (station_id) REFERENCES station(station_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT uq_trip_stop
    UNIQUE (trip_id, station_id),
  CONSTRAINT chk_trip_stop_times
    CHECK (
      (arrival_time IS NULL AND departure_time IS NULL)
      OR (arrival_time IS NOT NULL AND departure_time IS NOT NULL AND departure_time >= arrival_time)
    )
);

-- 8) 승객
CREATE TABLE passenger (
  passenger_id  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          VARCHAR(50) NOT NULL,
  phone_number  VARCHAR(20) NOT NULL UNIQUE,
  birth_date    DATE NOT NULL
);

-- 9) 티켓 (예약/결제/취소)
CREATE TABLE ticket (
  ticket_id        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  passenger_id     INT NOT NULL,
  trip_id          INT NOT NULL,
  from_station_id  INT NOT NULL,
  to_station_id    INT NOT NULL,
  ticket_status    VARCHAR(20) NOT NULL DEFAULT 'RESERVED',
  price            INT NOT NULL DEFAULT 0,
  reserved_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_ticket_passenger
    FOREIGN KEY (passenger_id) REFERENCES passenger(passenger_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_ticket_trip
    FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_ticket_from_station
    FOREIGN KEY (from_station_id) REFERENCES station(station_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_ticket_to_station
    FOREIGN KEY (to_station_id) REFERENCES station(station_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_ticket_status
    CHECK (ticket_status IN ('RESERVED', 'PAID', 'CANCELLED', 'REFUNDED')),
  CONSTRAINT chk_price
    CHECK (price >= 0),
  CONSTRAINT chk_from_to_diff
    CHECK (from_station_id <> to_station_id)
);

-- 10) 운행 상태 변경 로그 (실시간 업데이트 이력)
CREATE TABLE trip_status_log (
  log_id        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  trip_id       INT NOT NULL,
  old_status    VARCHAR(20) NOT NULL,
  new_status    VARCHAR(20) NOT NULL,
  delay_minutes INT NOT NULL DEFAULT 0,
  reason        VARCHAR(200) NULL,
  changed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_status_log_trip
    FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_log_status
    CHECK (old_status IN ('ON_TIME', 'DELAYED', 'CANCELLED', 'ENDED')
       AND new_status IN ('ON_TIME', 'DELAYED', 'CANCELLED', 'ENDED')),
  CONSTRAINT chk_log_delay
    CHECK (delay_minutes >= 0)
);

-- 2. INDEX (성능 최적화)

-- 정류장 검색(이름/지역)
CREATE INDEX idx_station_name ON station(station_name);
CREATE INDEX idx_station_region ON station(region);

-- 노선 정류장 순서 조회
CREATE INDEX idx_route_stop_route_order ON route_stop(route_id, stop_order);

-- 날짜별/노선별 시간표 조회
CREATE INDEX idx_trip_route_date ON trip(route_id, service_date);
CREATE INDEX idx_trip_status_updated ON trip(trip_status, updated_at);

-- 운행편 내 정류장 시각 조회
CREATE INDEX idx_trip_stop_trip_station ON trip_stop(trip_id, station_id);

-- 예약 조회

CREATE INDEX idx_ticket_trip_status ON ticket(trip_id, ticket_status);
CREATE INDEX idx_ticket_passenger ON ticket(passenger_id);

-- 로그 조회
CREATE INDEX idx_status_log_trip_time ON trip_status_log(trip_id, changed_at);

-- 3. VIEW (조회 단순화)

-- 3-1) 운행편 시간표 뷰: 운행편 + 정류장 + 도착/출발 시각
CREATE VIEW v_trip_timetable AS
SELECT
  t.trip_id,
  t.service_date,
  t.trip_status,
  t.delay_minutes,
  r.route_id,
  r.route_name,
  r.route_type,
  s.station_id,
  s.station_name,
  s.region,
  ts.arrival_time,
  ts.departure_time
FROM trip t
JOIN route r ON r.route_id = t.route_id
JOIN trip_stop ts ON ts.trip_id = t.trip_id
JOIN station s ON s.station_id = ts.station_id;

-- 3-2) 노선 경로 뷰: 노선별 정류장 순서 목록

CREATE VIEW v_route_path AS
SELECT
  r.route_id,
  r.route_name,
  r.route_type,
  STRING_AGG(
    (rs.stop_order::TEXT || '.' || s.station_name),
    ' -> ' ORDER BY rs.stop_order
  ) AS route_path
FROM route r
JOIN route_stop rs ON rs.route_id = r.route_id
JOIN station s ON s.station_id = rs.station_id
GROUP BY r.route_id, r.route_name, r.route_type;

-- 4. 샘플 데이터 (INSERT)

-- 관리자
INSERT INTO admin (admin_name, phone_number, admin_role)
VALUES
  ('운영관리자', '010-1111-2222', 'OPERATOR'),
  ('통계관리자', '010-3333-4444', 'ANALYST');

-- 정류장
INSERT INTO station (station_name, region, station_type)
VALUES
  ('서울역', '서울', 'RAIL_STATION'),
  ('용산역', '서울', 'RAIL_STATION'),
  ('수원역', '경기', 'RAIL_STATION'),
  ('강남고속버스터미널', '서울', 'BUS_STOP'),
  ('성남종합버스터미널', '경기', 'BUS_STOP');

-- 노선
INSERT INTO route (route_name, route_type)
VALUES
  ('KTX-서울-수원', 'RAIL'),
  ('버스-강남-성남', 'BUS');

-- 노선_정류장
-- KTX-서울-수원: 서울역(1) -> 용산역(2) -> 수원역(3)
INSERT INTO route_stop (route_id, station_id, stop_order)
SELECT r.route_id, s.station_id, x.stop_order
FROM (VALUES
  ('KTX-서울-수원','서울역',1),
  ('KTX-서울-수원','용산역',2),
  ('KTX-서울-수원','수원역',3),
  ('버스-강남-성남','강남고속버스터미널',1),
  ('버스-강남-성남','성남종합버스터미널',2)
) AS x(route_name, station_name, stop_order)
JOIN route r ON r.route_name = x.route_name
JOIN station s ON s.station_name = x.station_name;

-- 차량
INSERT INTO vehicle (vehicle_type, vehicle_number, total_capacity)
VALUES
  ('TRAIN', 'KTX-101', 300),
  ('BUS', 'BUS-88가1234', 40);

-- 운행편 (예: 오늘 기준이 아니라 예시 날짜)
INSERT INTO trip (route_id, vehicle_id, service_date, depart_time, arrive_time, trip_status, delay_minutes, max_capacity)
SELECT r.route_id, v.vehicle_id, DATE '2025-12-21', TIME '09:00', TIME '10:10', 'ON_TIME', 0, 300
FROM route r JOIN vehicle v ON r.route_name='KTX-서울-수원' AND v.vehicle_number='KTX-101';

INSERT INTO trip (route_id, vehicle_id, service_date, depart_time, arrive_time, trip_status, delay_minutes, max_capacity)
SELECT r.route_id, v.vehicle_id, DATE '2025-12-21', TIME '11:00', TIME '11:50', 'DELAYED', 10, 40
FROM route r JOIN vehicle v ON r.route_name='버스-강남-성남' AND v.vehicle_number='BUS-88가1234';

-- 운행편_정류장 (간단히 예시)
-- KTX trip_id를 찾아 넣기
INSERT INTO trip_stop (trip_id, station_id, arrival_time, departure_time)
SELECT t.trip_id, s.station_id, TIME '09:00', TIME '09:00'
FROM trip t JOIN station s ON s.station_name='서울역'
JOIN route r ON r.route_id=t.route_id
WHERE r.route_name='KTX-서울-수원' AND t.service_date=DATE '2025-12-21' AND t.depart_time=TIME '09:00';

INSERT INTO trip_stop (trip_id, station_id, arrival_time, departure_time)
SELECT t.trip_id, s.station_id, TIME '09:15', TIME '09:17'
FROM trip t JOIN station s ON s.station_name='용산역'
JOIN route r ON r.route_id=t.route_id
WHERE r.route_name='KTX-서울-수원' AND t.service_date=DATE '2025-12-21' AND t.depart_time=TIME '09:00';

INSERT INTO trip_stop (trip_id, station_id, arrival_time, departure_time)
SELECT t.trip_id, s.station_id, TIME '10:10', TIME '10:10'
FROM trip t JOIN station s ON s.station_name='수원역'
JOIN route r ON r.route_id=t.route_id
WHERE r.route_name='KTX-서울-수원' AND t.service_date=DATE '2025-12-21' AND t.depart_time=TIME '09:00';

-- 버스 trip_stop
INSERT INTO trip_stop (trip_id, station_id, arrival_time, departure_time)
SELECT t.trip_id, s.station_id, TIME '11:00', TIME '11:00'
FROM trip t JOIN station s ON s.station_name='강남고속버스터미널'
JOIN route r ON r.route_id=t.route_id
WHERE r.route_name='버스-강남-성남' AND t.service_date=DATE '2025-12-21' AND t.depart_time=TIME '11:00';

INSERT INTO trip_stop (trip_id, station_id, arrival_time, departure_time)
SELECT t.trip_id, s.station_id, TIME '11:50', TIME '11:50'
FROM trip t JOIN station s ON s.station_name='성남종합버스터미널'
JOIN route r ON r.route_id=t.route_id
WHERE r.route_name='버스-강남-성남' AND t.service_date=DATE '2025-12-21' AND t.depart_time=TIME '11:00';

-- 승객
INSERT INTO passenger (name, phone_number, birth_date)
VALUES
  ('김철수', '010-5555-1111', DATE '2000-01-01'),
  ('이영희', '010-5555-2222', DATE '1999-02-02');

-- 5. 함수 / 프로시저
-- 5-1) 함수: 기간 내 노선 승객수(취소 제외)
CREATE FUNCTION route_ridership(p_route_id INT, p_start DATE, p_end DATE)
RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
  v_cnt INT;
BEGIN
  SELECT COUNT(*)
  INTO v_cnt
  FROM ticket tk
  JOIN trip t ON t.trip_id = tk.trip_id
  WHERE t.route_id = p_route_id
    AND t.service_date BETWEEN p_start AND p_end
    AND tk.ticket_status IN ('RESERVED', 'PAID');

  RETURN v_cnt;
END;
$$;

-- 5-2) 함수: 운행편 지연 분(단순: trip.delay_minutes 반환)
CREATE FUNCTION trip_delay_minutes(p_trip_id INT)
RETURNS INT
LANGUAGE sql
AS $$
  SELECT delay_minutes FROM trip WHERE trip_id = p_trip_id;
$$;

-- 5-3) 프로시저: 티켓 예약 (정원 체크 포함)
CREATE PROCEDURE reserve_ticket(
    p_passenger_id INT,
    p_trip_id INT,
    p_from_station_id INT,
    p_to_station_id INT,
    p_price INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_max INT;
    v_current INT;
BEGIN
    -- 운행편 존재 및 좌석 잠금 (동시 예약 방지)
    SELECT max_capacity
    INTO v_max
    FROM trip
    WHERE trip_id = p_trip_id
    FOR UPDATE;

    IF v_max IS NULL THEN
        RAISE EXCEPTION '운행편이 존재하지 않습니다. trip_id=%', p_trip_id;
    END IF;

    -- 현재 예약 수 조회
    SELECT COUNT(*)
    INTO v_current
    FROM ticket
    WHERE trip_id = p_trip_id
      AND ticket_status IN ('RESERVED', 'PAID');

    -- 정원 초과 검사
    IF v_current >= v_max THEN
        RAISE EXCEPTION '좌석이 모두 매진되었습니다.';
    END IF;

    -- 티켓 예약
    INSERT INTO ticket (
        passenger_id,
        trip_id,
        from_station_id,
        to_station_id,
        ticket_status,
        price
    )
    VALUES (
        p_passenger_id,
        p_trip_id,
        p_from_station_id,
        p_to_station_id,
        'RESERVED',
        p_price
    );
END;
$$;

-- 5-4) 프로시저: 티켓 취소
CREATE PROCEDURE cancel_ticket(p_ticket_id INT)
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE ticket
  SET ticket_status = 'CANCELLED'
  WHERE ticket_id = p_ticket_id
    AND ticket_status IN ('RESERVED', 'PAID');

  IF NOT FOUND THEN
    RAISE EXCEPTION '취소할 티켓이 없거나 이미 취소되었습니다. ticket_id=%', p_ticket_id;
  END IF;
END;
$$;

-- 6. 시나리오별 SQL 질의 (10개 이상)

-- [시나리오 1] 지역별 정류장 조회 (조건 검색)
SELECT station_id, station_name, region, station_type
FROM station
WHERE region = '서울'
ORDER BY station_name;

-- [시나리오 2] 정류장명 키워드 검색 (LIKE)
SELECT station_id, station_name, region
FROM station
WHERE station_name LIKE '%역%'
ORDER BY station_name;

-- [시나리오 3] 노선별 경유 정류장 순서 조회 (JOIN + ORDER BY)

SELECT r.route_name, rs.stop_order, s.station_name
FROM route r
JOIN route_stop rs ON rs.route_id = r.route_id
JOIN station s ON s.station_id = rs.station_id
WHERE r.route_name = 'KTX-서울-수원'
ORDER BY rs.stop_order;

-- [시나리오 4] 특정 날짜의 노선 시간표(운행편) 조회 (JOIN)
SELECT t.trip_id, r.route_name, t.service_date, t.depart_time, t.arrive_time, t.trip_status, t.delay_minutes
FROM trip t
JOIN route r ON r.route_id = t.route_id
WHERE t.service_date = DATE '2025-12-21'
ORDER BY t.depart_time;

-- [시나리오 5] 특정 운행편의 정류장별 도착/출발 시각 조회 (VIEW 사용)
SELECT *
FROM v_trip_timetable
WHERE trip_id IN (SELECT trip_id FROM trip WHERE service_date = DATE '2025-12-21')
ORDER BY trip_id, arrival_time;

-- [시나리오 6] 직행 경로 검색: 출발~도착을 모두 포함하는 같은 노선 찾기 (서브쿼리)
-- (단순 버전: 같은 route에 두 station이 존재하면 후보)
SELECT DISTINCT r.route_id, r.route_name
FROM route r
WHERE EXISTS (
  SELECT 1 FROM route_stop rs JOIN station s ON s.station_id=rs.station_id
  WHERE rs.route_id = r.route_id AND s.station_name = '서울역'
)
AND EXISTS (
  SELECT 1 FROM route_stop rs JOIN station s ON s.station_id=rs.station_id
  WHERE rs.route_id = r.route_id AND s.station_name = '수원역'
);

-- [시나리오 7] 환승 1회 경로 검색: A -> X -> B (자기조인)
-- 출발 A(서울역), 도착 B(성남종합버스터미널) 예시
SELECT
  r1.route_name AS first_route,
  sx.station_name AS transfer_station,
  r2.route_name AS second_route
FROM route_stop a
JOIN route r1 ON r1.route_id = a.route_id
JOIN route_stop x1 ON x1.route_id = r1.route_id
JOIN station sa ON sa.station_id = a.station_id
JOIN station sx ON sx.station_id = x1.station_id
JOIN route_stop x2 ON x2.station_id = sx.station_id
JOIN route r2 ON r2.route_id = x2.route_id
JOIN route_stop b ON b.route_id = r2.route_id
JOIN station sb ON sb.station_id = b.station_id
WHERE sa.station_name = '서울역'
  AND sb.station_name = '성남종합버스터미널'
  AND r1.route_id <> r2.route_id;

-- [시나리오 8] 티켓 예약(프로시저 호출) + 결과 확인 (DML)
--  (김철수: passenger_id=1 가정, 실제론 SELECT로 확인 가능)
--  운행편ID를 먼저 확인
SELECT trip_id FROM trip ORDER BY trip_id;

-- 예: 첫 번째 운행편에 예약
SELECT MIN(trip_id) FROM trip;
SELECT station_id FROM station WHERE station_name = '서울역';
SELECT station_id FROM station WHERE station_name = '수원역';

CALL reserve_ticket(1, 1, 1, 3, 50000);

SELECT ticket_id, passenger_id, trip_id, ticket_status, price, reserved_at
FROM ticket
ORDER BY ticket_id DESC;

-- [시나리오 9] 예약 취소(프로시저) (DML)
SELECT MAX(ticket_id) FROM ticket;

CALL cancel_ticket(5);

SELECT ticket_id, ticket_status
FROM ticket
ORDER BY ticket_id DESC;

-- [시나리오 10] 운행편별 현재 유효 예약 수 집계 (COUNT + GROUP BY)
SELECT
  t.trip_id,
  r.route_name,
  t.service_date,
  COUNT(tk.ticket_id) AS active_bookings
FROM trip t
JOIN route r ON r.route_id = t.route_id
LEFT JOIN ticket tk
  ON tk.trip_id = t.trip_id
 AND tk.ticket_status IN ('RESERVED','PAID')
GROUP BY t.trip_id, r.route_name, t.service_date
ORDER BY t.trip_id;

-- [시나리오 11] 노선별 승객수/매출 통계 (SUM + GROUP BY + HAVING)

SELECT
  r.route_name,
  COUNT(tk.ticket_id) AS total_tickets,
  SUM(tk.price) AS total_revenue
FROM ticket tk
JOIN trip t ON t.trip_id = tk.trip_id
JOIN route r ON r.route_id = t.route_id
WHERE tk.ticket_status IN ('PAID','RESERVED')
GROUP BY r.route_name
HAVING COUNT(tk.ticket_id) >= 1
ORDER BY total_revenue DESC;

-- [시나리오 12] 지연 운행편 조회 및 지연률(간단) (조건 + 집계)
SELECT
  COUNT(*) FILTER (WHERE trip_status='DELAYED') AS delayed_count,
  COUNT(*) AS total_count,
  ROUND( (COUNT(*) FILTER (WHERE trip_status='DELAYED')::NUMERIC / NULLIF(COUNT(*),0)) * 100, 2) AS delayed_rate_percent
FROM trip
WHERE service_date = DATE '2025-12-21';

-- [시나리오 13] 함수 사용 예시: 기간 내 노선 승객수
SELECT route_ridership(
  (SELECT route_id FROM route WHERE route_name='KTX-서울-수원'),
  DATE '2025-12-20',
  DATE '2025-12-21'
) AS ridership;

-- [시나리오 14] 뷰 사용 예시: 노선 경로 문자열 확인

SELECT * FROM v_route_path ORDER BY route_id;
