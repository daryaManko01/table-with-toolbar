import Login from "../form/Login.jsx";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Header from "../header/Header.jsx";
import Img from "../../assets/image.png";
import Image from "react-bootstrap/Image";
import UsersTable from "../table/UsersTable.jsx";
import { useState } from "react";

function App() {

    // Авторизация прошла успешно
    const [isUserLogged, setUserLogged] = useState(false);

    if (isUserLogged) {
        return (
            <UsersTable />
        );
    }

    return (
        <Container fluid className="min-vh-100 px-0">
            <Row className="min-vh-100 g-0">

                {/* Левая часть с формой */}
                <Col
                    xs={12}
                    md={6}
                    className="d-flex flex-column p-3 p-sm-4 p-lg-5"
                >
                    <div className="mb-4">
                        <Header />
                    </div>

                    <div
                        className="my-auto mx-auto w-100 py-4"
                        style={{ maxWidth: '380px' }}
                    >
                        <Login logUser={setUserLogged} />
                    </div>
                </Col>

                {/* Правая часть с изображением */}
                <Col
                    xs={12}
                    md={6}
                    className="bg-primary position-relative"
                    style={{ minHeight: '250px' }}
                >
                    <Image
                        src={Img}
                        alt="Image"
                        className="w-100 h-100 object-fit-cover position-absolute top-0 start-0"
                    />
                </Col>


            </Row>
        </Container>
    );
}

export default App;