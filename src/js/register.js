import {auth,db} from "./firebase-config.js";
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";


// lay du lieu tu form id
const inpUsername = document.querySelector("#username");
const inpEmail = document.querySelector("#email");
const inpPassword = document.querySelector("#password");
const inpConfirmPassword = document.querySelector("#confirmPassword");
// gọi hàm đăng ký của Firebase Authentication
const registerForm = document.querySelector("#registerForm");

const handleRegister = function(event) {
    event.preventDefault();
    let username = inpUsername.value.trim();
    let email = inpEmail.value.trim();
    let password = inpPassword.value.trim();
    let confirmPassword = inpConfirmPassword.value.trim();  

    
     
    let role_id = 2; // mac dinh la khach hang
    if(!username || !email || !password || !confirmPassword) {
        alert("Vui lòng điền đầy đủ thông tin");
        return;
    }
    if(password !== confirmPassword) {
        alert("Mật khẩu xác nhận không khớp");
        return;
    }
    createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
        const user = userCredential.user;
        // tao loai nguoi dung trong firestore
        const userData = {
            username,
            email,
            password, //lưu ý trong thực tế không nên lưu mật khẩu dưới dạng văn bản thuần túy mã hóa
            role_id,
            blance : 0,
        }
        return addDoc(collection(db, "users"), userData);
    })
    .then(() => {
        alert("Đăng ký thành công");
        window.location.href = "login.html";
    })
    .catch((error) => {
        alert("Lỗi: " + error.message);
    });
        
}

registerForm.addEventListener("submit", handleRegister);