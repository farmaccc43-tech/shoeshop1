import { db } from "./firebase-config.js";
import { checkSession } from "./check_session.js";
import {
  collection,
  query,
  getDocs,
  limit,
  orderBy,
  doc,
  getDoc,
  where, updateDoc,addDoc
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

// ham hieenrt thị sản phẩm
export const getProductsList = async (limitCount, container) => {
  let html = "";
  try {
    const q = query(
      collection(db, "products"), 
      orderBy("createAt", "desc"),
      limit(limitCount),
    );
    const querySnapshot = await getDocs(q);
    // console.log(querySnapshot);
    querySnapshot.forEach((doc) => {
      // console.log(doc.id,doc.data());
      // hieen ra giao dien
      const product = doc.data();
      const productId = doc.id;
      // thay doi gia tien theo tien te
      const formattedPrice = new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(product.price);
      html += `
                <div class="product-item col-md-3 col-6">
                    <div class="content p-2">
                        <img src="${product.imageUrl}" alt="${product.name}" class="img-fluid rounded">
                        <div class="text p-2">
                            <div class="d-flex justify-content-between flex-column align-items-center">
                                <h5 class="mb-2 text-uppercase">${product.name}</h5>
                                <p class="mb-3 ">Giá : <span class="fs-6 fw-semibold text-danger">${formattedPrice}</span></p>
                            </div>
                            <button type="button" class="btn btn-primary mt-2 w-100 btn-order" data-product-id="${productId}">Mua ngay</button>
                        </div>
                    </div>
                </div>
            `;
    });
    container.innerHTML = html;
    // thêm sự kiện click cho các nút "Mua ngay"
    const btnOrder = document.querySelectorAll(".btn-order");
    btnOrder.forEach((btn) => {
      btn.addEventListener("click", () => {
        const productId = btn.getAttribute("data-product-id");
        checkSession();
        // gọi hàm hiển thi order form
        showOrderForm(productId);
      });
    });
  } catch (error) {
    console.error("Lỗi khi lấy sản phẩm: ", error);
  }
};

//ham hien thi form dat hang
const showOrderForm = async (productId) => {
  let orderForm = document.querySelector(".order-form");
  orderForm.style.display = "block";
  try {
    const docRef = doc(db, "products", productId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const product = docSnap.data();
      // console.log("Thông tin sản phẩm: ", product);
    // thay doi gia tien theo tien te
    const formattedPrice = new Intl.NumberFormat("vi-VN", {style: "currency",currency: "VND",}).format(product.price);
    orderForm.innerHTML = `
                <div class="p-3 bg-light rounded shadow content">
                    <button type="button" class="btn btn-secondary btn-cancel" data-bs-dismiss="modal">Đóng </button>
                    <div class="row ">
                        <div class="col-md-4 col-12">
                            <img src="${product.imageUrl}" alt="${product.name}" class="img-fluid rounded">
                        </div>
                        <div class="col-md-8 col-12">
                            <h5>${product.name}</h5>
                            <p>Giá : ${formattedPrice}</p>
                            <form id="order-form">
                                 <div class="mb-3">
                                    <label for="quantity" class="form-label">Số lượng</label>
                                    <input type="number" class="form-control" id="quantity" min="1" value="1" required>
                                 </div>
                                 <button type="submit" class="btn btn-primary btn-confirm-order w-100" data-price="${product.price}">Xác nhận</button>
                            </form>
                        </div>
                    </div>
                </div>
        `;
        // sự kiện nút đóng form
        const btnClose = orderForm.querySelector(".btn-cancel");
        btnClose.addEventListener("click", () => {
            orderForm.innerHTML = "";
            orderForm.style.display = "none";
        });
        // sự kiện xác nhận đặt hàng
        const confirmOrder = orderForm.querySelector(".btn-confirm-order");
        confirmOrder.addEventListener("click", (e) => {
            e.preventDefault();

            const quantity = orderForm.querySelector("#quantity").value;
            const productPrice = confirmOrder.getAttribute("data-price");

            handleOrder(productId, quantity, productPrice);
        });
    } else {
      // docSnap.data() will be undefined in this case
      console.log("No such document!");
    }

  } catch (error) {
    console.log("Lỗi khi lấy thông tin sản phẩm: ", error);
  }
};
// kiểm tra phiên đăng nhập
let userSession = JSON.parse(localStorage.getItem("user_session"));
// ham xử lý đơn hàng
const handleOrder = async (productId, quantity, productPrice) => {
    let userSession = JSON.parse(localStorage.getItem("user_session"));
    if(!userSession) {
        alert("vui lòng đăng nhập để đặt hàng");
        return;
    }
    // lấy thông tin người dùng đặt hàng
    let authEmail = userSession.user.email;
   
    try{
        const q = query(collection(db, "users"), where("email", "==", authEmail));
        const querySnapshot = await getDocs(q);
        if(querySnapshot.empty) {
            console.log("Không tìm thấy người dùng với email: ", authEmail);
            // alert("Người dùng không tồn tại");
            return;
        }
        for(const userDoc of querySnapshot.docs) {
          let author = userDoc.data();
          const totalPrice = parseInt(quantity) * parseInt(productPrice);
          if(author.blance < totalPrice) {
            alert("Số dư không đủ để đặt hàng");
            return;
          }
          // lưu đơn hàng
          const productDocs = await getDoc(doc(db, "products", productId));
          const orderData = {
            author: authEmail,
            product: productDocs.data(),
            quantity: parseInt(quantity),
            status: 0, // 0: đang xử lý, 1: đã hoàn thành, 2: đã hủy
            // totalPrice: totalPrice,
            createAt: new Date(),
          };
          // lưu đơn hàng vào collection firestore
          await addDoc(collection(db, "orders"), orderData);
          // cập nhật số dư người dùng
          const newBalance = author.blance - totalPrice;
          await updateDoc(userDoc.ref, {
            blance: author.blance - totalPrice
          });
          alert("Đặt hàng thành công");
          document.querySelector(".order-form").style.display = "none";
        }

    }catch(error) {
        console.log("Lỗi khi xử lý đặt hàng hoặc cập nhật số dư: ", error);
    }

}