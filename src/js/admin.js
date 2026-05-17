import { auth, db } from "./firebase-config.js";

import {
collection,
getDocs,
doc,
deleteDoc,
updateDoc,
addDoc
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

import { signOut }
from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";


// ==================== PRODUCTS ====================

const loadProducts = async ()=>{

const snapshot = await getDocs(collection(db,"products"));

let html = `

<h2>📦 Quản lý sản phẩm</h2>

<div style="margin-bottom:20px">

<input id="p-name" maxlength="27" placeholder="Tên">
<input id="p-price" placeholder="Giá">
<input id="p-image" placeholder="Image URL">

<button class="btn btn-add" onclick="addProduct()">
Thêm
</button>

</div>

<div class="product-grid">

`;

snapshot.forEach(docSnap=>{

const p = docSnap.data();

html+=`

<div class="card">

<img src="${p.imageUrl}">

<h3>${p.name}</h3>

<p class="price">
${new Intl.NumberFormat("vi-VN").format(p.price)} VNĐ
</p>

<button class="btn btn-edit"
onclick="editProduct('${docSnap.id}')">
Sửa
</button>

<button class="btn btn-delete"
onclick="deleteProduct('${docSnap.id}')">
Xóa
</button>

</div>

`;

});

html+="</div>";

document.getElementById("admin-content").innerHTML = html;

};


// add product

const addProduct = async ()=>{

const name = document.getElementById("p-name").value.trim();
const price = document.getElementById("p-price").value.trim();
const image = document.getElementById("p-image").value.trim();


// ===== RÀNG BUỘC =====

// kiểm tra rỗng
if(!name || !price || !image){
alert("Vui lòng nhập đầy đủ thông tin sản phẩm");
return;
}

// kiểm tra giá
if(isNaN(price) || Number(price) <= 0){
alert("Giá sản phẩm không hợp lệ");
return;
}

// kiểm tra link ảnh
if(
!image.startsWith("http://") &&
!image.startsWith("https://")
){
alert("Link ảnh không hợp lệ");
return;
}

await addDoc(collection(db,"products"),{
name,
price: Number(price),
imageUrl: image,
createAt: new Date()
});

alert("Thêm sản phẩm thành công");

// reset input
document.getElementById("p-name").value = "";
document.getElementById("p-price").value = "";
document.getElementById("p-image").value = "";

loadProducts();

};


// delete product

const deleteProduct = async(id)=>{

if(!confirm("Xóa sản phẩm?")) return;

await deleteDoc(doc(db,"products",id));

loadProducts();

};


// edit product

const editProduct = async(id)=>{

const price=prompt("Nhập giá mới");

await updateDoc(doc(db,"products",id),{
price:Number(price)
});

loadProducts();

};



// ==================== ORDERS ====================

const loadOrders = async ()=>{

const snapshot = await getDocs(collection(db,"orders"));

let html = `
<h2> Quản lý đơn hàng</h2>

<div class="order-grid">
`;

snapshot.forEach(docSnap=>{

const o = docSnap.data();

let statusText="";
let statusClass="";
let button="";

if(o.status==0){
statusText="Chờ xác nhận";
statusClass="status-wait";

button=`
<button class="btn btn-confirm"
onclick="confirmOrder('${docSnap.id}')">
Xác nhận
</button>
`;
}

if(o.status==1){
statusText="Đã xác nhận";
statusClass="status-success";
}

if(o.status==2){
statusText="Đã hủy";
statusClass="status-cancel";
}

html+=`

<div class="order-card">

<img src="${o.product.imageUrl}">

<h3>${o.product.name}</h3>

<p class="order-info">👤 ${o.author}</p>

<p class="order-info">Số lượng: ${o.quantity}</p>

<p class="order-info">Giá: ${o.product.price}</p>

<p class="${statusClass}">
${statusText}
</p>

${button}

</div>

`;

});

html+="</div>";

document.getElementById("admin-content").innerHTML = html;

};

const confirmOrder = async(id)=>{

await updateDoc(doc(db,"orders",id),{
status:1
});

alert("Đã xác nhận đơn");

loadOrders();

};


// ==================== USERS ====================

const loadUsers = async ()=>{

const snapshot = await getDocs(collection(db,"users"));

let html = `
<h2> Quản lý Users</h2>

<div class="user-grid">
`;

snapshot.forEach(docSnap=>{

const u = docSnap.data();

html+=`

<div class="user-card">

<h3>${u.email}</h3>

<p class="wallet"> Ví: ${u.blance}</p>

<p class="${u.role_id==1 ? "role-admin":"role-user"}">

${u.role_id==1?"Admin":"User"}

</p>

</div>

`;

});

html+="</div>";

document.getElementById("admin-content").innerHTML = html;

};



// ==================== REVENUE ====================

const loadRevenue = async ()=>{

const snapshot = await getDocs(collection(db,"orders"));

let total = 0;
let orders = 0;

snapshot.forEach(docSnap=>{

const o = docSnap.data();

if(o.status==1){

orders++;

total += o.product.price * o.quantity;

}

});

document.getElementById("admin-content").innerHTML = `

<h2> Thống kê doanh thu</h2>

<div class="revenue-dashboard">

<div class="stat-card">

<h3>Tổng đơn hàng</h3>

<h1>${orders}</h1>

</div>

<div class="stat-card">

<h3>Tổng doanh thu</h3>

<h1>

${new Intl.NumberFormat("vi-VN",{style:"currency",currency:"VND"}).format(total)}

</h1>

</div>

</div>

`;

};


// ==================== LOGOUT ====================

const logoutAdmin = async ()=>{

if(!confirm("Bạn muốn đăng xuất?")) return;

await signOut(auth);

localStorage.removeItem("user_session");

window.location.href="index.html";

};

// ==================== MESSAGES ====================

const loadMessages = async ()=>{

const snapshot = await getDocs(collection(db,"customer_messages"));

let html = `
<h2>Tin nhắn khách hàng</h2>
`;

snapshot.forEach(docSnap=>{

const m = docSnap.data();

html += `
<div class="order-card">

<p><b>Khách:</b> ${m.question}</p>

<textarea
id="reply-${docSnap.id}"
placeholder="Nhập phản hồi..."
style="width:100%;height:100px"
>${m.answer || ""}</textarea>

<button
class="btn btn-confirm"
onclick="replyMessage('${docSnap.id}')">
Trả lời
</button>

</div>
`;

});

document.getElementById("admin-content").innerHTML = html;

};

const replyMessage = async(id)=>{

const answer =
document.getElementById(`reply-${id}`).value;

await updateDoc(doc(db,"customer_messages",id),{
answer,
status:1
});

alert("Đã trả lời khách hàng");

loadMessages();

};


window.loadMessages = loadMessages;
window.replyMessage = replyMessage;



// EXPORT

window.loadProducts=loadProducts;
window.addProduct=addProduct;
window.deleteProduct=deleteProduct;
window.editProduct=editProduct;

window.loadOrders=loadOrders;
window.confirmOrder=confirmOrder;

window.loadUsers=loadUsers;

window.loadRevenue=loadRevenue;

window.logoutAdmin=logoutAdmin;