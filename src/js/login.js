import { auth,db } from "./firebase-config.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
import {
  collection,
  query,
  where,
  getDocs,
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";
const inpEmail = document.querySelector("#email");
const inpPassword = document.querySelector("#password");
const btnLogin = document.querySelector("#loginForm");

const handleLogin = async function (event) {
  event.preventDefault();

  let email = inpEmail.value.trim();
  let password = inpPassword.value.trim();

  if (!email || !password) {
    alert("Vui lòng điền đầy đủ thông tin");
    return;
  }

  try {
    // đăng nhập firebase auth
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );

    const user = userCredential.user;

    // tìm user trong firestore
    const q = query(collection(db, "users"), where("email", "==", user.email));

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      alert("Không tìm thấy user");
      return;
    }

    snapshot.forEach((doc) => {
      const userData = doc.data();

      const usersession = {
        user: {
          email: user.email,
          role: userData.role_id,
        },
        expiry: new Date().getTime() + 2 * 60 * 60 * 1000,
      };

      localStorage.setItem("user_session", JSON.stringify(usersession));

      alert("Đăng nhập thành công");

      // phân quyền
      if (userData.role_id == 1) {
        // admin
        window.location.href = "admin.html";
      } else {
        // user
        window.location.href = "index.html";
      }
    });
  } catch (error) {
    alert("Lỗi: " + error.message);
  }
};

btnLogin.addEventListener("submit", handleLogin);
