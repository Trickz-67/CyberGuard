
import {
    registerWithEmail,
    loginWithGoogle,
    redirectIfLoggedIn
} from "./auth.js";

document.addEventListener("DOMContentLoaded", () => {

    redirectIfLoggedIn();

    const form = document.getElementById("registerForm");
    const message = document.getElementById("authMessage");

    const registerButton = document.getElementById("registerButton");
    const googleButton = document.getElementById("googleRegister");

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput =
        document.getElementById("confirmPassword");

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    function showMessage(text, type = "error") {

        message.textContent = text;
        message.className = `auth-message ${type}`;

    }

    function getErrorMessage(error) {

        const errors = {

            "auth/email-already-in-use":
                "Email này đã được sử dụng.",

            "auth/invalid-email":
                "Địa chỉ email không hợp lệ.",

            "auth/weak-password":
                "Mật khẩu chưa đủ mạnh.",

            "auth/network-request-failed":
                "Lỗi kết nối mạng. Vui lòng thử lại.",

            "auth/operation-not-allowed":
                "Phương thức đăng ký này chưa được bật trong Firebase.",

            "permission-denied":
                "Không có quyền lưu thông tin vào Firestore."

        };

        return errors[error.code] ||
            "Không thể tạo tài khoản. Vui lòng thử lại.";

    }

    // Đăng ký Email.
    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (name.length < 2) {

            showMessage("Vui lòng nhập họ tên hợp lệ.");

            return;
        }

        if (password.length < 8) {

            showMessage("Mật khẩu cần có ít nhất 8 ký tự.");

            return;
        }

        if (password !== confirmPassword) {

            showMessage("Mật khẩu xác nhận không khớp.");

            return;
        }

        registerButton.disabled = true;
        googleButton.disabled = true;

        registerButton.textContent = "Creating account...";

        showMessage("");

        try {

            await registerWithEmail(name, email, password);

            showMessage(
                "Tạo tài khoản thành công! Đang chuyển trang...",
                "success"
            );

            window.location.replace("dashboard.html");

        } catch (error) {

            console.error("Registration error:", error);

            showMessage(getErrorMessage(error));

            registerButton.disabled = false;
            googleButton.disabled = false;

            registerButton.textContent = "Create Account";

        }

    });

    // Đăng ký Google.
    googleButton.addEventListener("click", async () => {

        registerButton.disabled = true;
        googleButton.disabled = true;

        showMessage("");

        try {

            await loginWithGoogle();

            showMessage(
                "Đăng nhập Google thành công!",
                "success"
            );

            window.location.replace("dashboard.html");

        } catch (error) {

            console.error("Google registration error:", error);

            showMessage(
                error.code === "auth/popup-closed-by-user"
                    ? "Bạn đã đóng cửa sổ Google."
                    : getErrorMessage(error)
            );

            registerButton.disabled = false;
            googleButton.disabled = false;

        }

    });

});
