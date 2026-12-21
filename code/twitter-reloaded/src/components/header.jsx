// src/components/header.jsx
import styled from "styled-components";

const HeaderBar = styled.header`
    width: 100%;
    padding: 15px 20px;
    background-color: ${({ theme }) => theme.background};
    color: ${({ theme }) => theme.text};
    border-bottom: 1px solid ${({ theme }) => theme.border};
    display: flex;
    justify-content: space-between;
    align-items: center;
`;

const Title = styled.h1`
    font-size: 20px;
    font-weight: bold;
`;

const ToggleButton = styled.button`
    background-color: ${({ theme }) => theme.button};
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;

    &:hover {
        opacity: 0.9;
    }
`;

export default function Header({ toggleTheme, isDark }) {
return (
    <HeaderBar>
        <Title>Twitter Clone</Title>
        <ToggleButton onClick={toggleTheme}>
        {isDark ? "☀️ 라이트 모드" : "🌙 다크 모드"}
        </ToggleButton>
    </HeaderBar>
    );
}
