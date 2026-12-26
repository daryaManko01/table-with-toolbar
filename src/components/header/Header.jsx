import Button from "react-bootstrap/Button";

function Header({ onLogout }) {
    return (
        <header className="d-flex justify-content-between align-items-center py-3">
            <div
                className="fw-bold fs-4"
                style={{ color: "rgba(149, 26, 42, 1)" }}
            >
                MODAL
            </div>

            {onLogout && (
                <Button variant="outline-danger" onClick={onLogout}>
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Выйти
                </Button>
            )}
        </header>
    );
}

export default Header;