import { Outlet, Link, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { auth } from "../firebase";

// 전체 레이아웃
const Wrapper = styled.div`
display: grid;
gap: 20px;
grid-template-columns: 1fr 4fr;
height: 100vh;
padding: 50px 0px;
width: 100%;
max-width: 860px;
`;

// 좌측 메뉴
const Menu = styled.div`
display: flex;
flex-direction: column;
align-items: center;
gap: 20px;
`;

// 아이콘 버튼
const MenuItem = styled.div`
cursor: pointer;
display: flex;
align-items: center;
justify-content: center;
border: 2px solid ${({ theme }) => theme.border};
height: 50px;
width: 50px;
border-radius: 25px;
margin: 5px;

svg {
    width: 30px;
    fill: ${({ theme }) => theme.text};
}

&.log-out {
    border-color: tomato;

    svg {
    fill: tomato;
    }
}
`;

// 테마 전환 버튼
const ToggleButton = styled.button`
background-color: ${({ theme }) => theme.button};
color: white;
border: none;
padding: 6px 12px;
font-weight: bold;
border-radius: 10px;
cursor: pointer;
margin-top: 20px;
`;

export default function Layout({ toggleTheme, isDark }) {
const navigate = useNavigate();

const onLogOut = async () => {
    const ok = confirm("로그아웃 하시겠습니까?");
    if (ok) {
    await auth.signOut();
    navigate("/login");
    }
};

return (
    <Wrapper>
    <Menu>
        <Link to="/">
        <MenuItem>
            <svg
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
            >
            <path
                clipRule="evenodd"
                fillRule="evenodd"
                d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6H3a1 1 0 0 1-.707-1.707l7-7Z"
            />
            </svg>
        </MenuItem>
        </Link>

        <Link to="/profile">
        <MenuItem>
            <svg
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
            >
            <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
            </svg>
        </MenuItem>
        </Link>

        <MenuItem onClick={onLogOut} className="log-out">
        <svg
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
            clipRule="evenodd"
            fillRule="evenodd"
            d="M3 4.25A2.25 2.25 0 0 1 5.25 2h5.5A2.25 2.25 0 0 1 13 4.25v2a.75.75 0 0 1-1.5 0v-2a.75.75 0 0 0-.75-.75h-5.5a.75.75 0 0 0-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 0 0 .75-.75v-2a.75.75 0 0 1 1.5 0v2A2.25 2.25 0 0 1 10.75 18h-5.5A2.25 2.25 0 0 1 3 15.75V4.25Z"
            />
            <path
            clipRule="evenodd"
            fillRule="evenodd"
            d="M19 10a.75.75 0 0 0-.75-.75H8.704l1.048-.943a.75.75 0 1 0-1.004-1.114l-2.5 2.25a.75.75 0 0 0 0 1.114l2.5 2.25a.75.75 0 1 0 1.004-1.114l-1.048-.943h9.546A.75.75 0 0 0 19 10Z"
            />
        </svg>
        </MenuItem>

        <ToggleButton onClick={toggleTheme}>
        {isDark ? "🌞 라이트모드" : "🌙 다크모드"}
        </ToggleButton>
    </Menu>

      {/* 실제 페이지 렌더링 영역 */}
    <Outlet />
    </Wrapper>
);
}
