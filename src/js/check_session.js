const checkSession  = function() {
    const userSession = JSON.parse(localStorage.getItem('user_session'));
    if(userSession ) {
        const now = new Date().getTime();
        if(now > userSession.expiry) {
            localStorage.removeItem('user_session');
            window.location.href = "./login.html";
        }else {
            console.log("phiên đăng nhập còn hợp lệ");
        }
    } else {
        window.location.href = "./login.html";
    }
}

export {checkSession};