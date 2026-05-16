import { auth, db } from "./firebase-config.js";
import { signOut } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  updateDoc,
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

const userSession = JSON.parse(localStorage.getItem("user_session"));

document.addEventListener("DOMContentLoaded", () => {
  const profileDropdown = document.querySelector("#author-menu-drd");

  // nếu trang không có menu user thì bỏ qua
  if (profileDropdown) {
    if (userSession) {
      const now = new Date().getTime();

      if (now < userSession.expiry) {
        profileDropdown.innerHTML = `
        <li class="bg-grey-light">
            <span class="dropdown-item">${userSession.user.email}</span>
        </li>
        <li><a class="dropdown-item" href="orders.html">Lịch sử mua hàng</a></li>
        <li><a class="dropdown-item" href="#" id="wallet-balance">Ví tiền : 0 đ</a></li>
        <li>
            <button class="btn text-danger w-100 text-start" id="logout-btn">
                Đăng xuất
            </button>
        </li>
        `;

        loadUserBalance();

        const logoutBtn = document.getElementById("logout-btn");

        if (logoutBtn) {
          logoutBtn.addEventListener("click", () => {
            if (confirm("Bạn có chắc muốn đăng xuất?")) {
              signOut(auth)
                .then(() => {
                  localStorage.removeItem("user_session");

                  alert("Đăng xuất thành công");

                  window.location.href = "./index.html";
                })
                .catch((error) => {
                  console.log("Lỗi khi đăng xuất: ", error);

                  alert("Đăng xuất thất bại");
                });
            }
          });
        }
      } else {
        localStorage.removeItem("user_session");

        alert("Phiên đăng nhập đã hết hạn");

        window.location.href = "login.html";
      }
    } else {
      profileDropdown.innerHTML = `
      <li><a class="dropdown-item" href="login.html">Đăng Nhập</a></li>
      <li><a class="dropdown-item" href="register.html">Đăng ký</a></li>
      `;
    }
  }

  // nếu trang có order-list thì load lịch sử
  if (document.getElementById("order-list")) {
    loadOrders();
  }
});

// ==========================
// lấy số dư ví
// ==========================

const loadUserBalance = async () => {
  try {
    const email = userSession.user.email;

    const q = query(collection(db, "users"), where("email", "==", email));

    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((doc) => {
      const userData = doc.data();

      const blance = new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(userData.blance || 0);

      const wallet = document.querySelector("#wallet-balance");

      if (wallet) {
        wallet.innerText = "Ví tiền : " + blance;
      }
    });
  } catch (error) {
    console.log("Lỗi khi lấy số dư ví:", error);
  }
};

// ==========================
// lấy lịch sử mua hàng
// ==========================

const loadOrders = async () => {
  if (!userSession) {
    alert("Vui lòng đăng nhập");
    window.location.href = "login.html";
    return;
  }

  try {
    const email = userSession.user.email;

    const q = query(
      collection(db, "orders"),
      where("author", "==", email),
      orderBy("createAt", "desc"),
    );

    const querySnapshot = await getDocs(q);

    let html = "";
    let totalMoney = 0;

    querySnapshot.forEach((docSnap) => {
      const order = docSnap.data();
      const id = docSnap.id;

      const price = order.product.price;
      const total = price * order.quantity;

      totalMoney += total;

      const priceFormat = new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(price);
      const totalFormat = new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(total);

      const date = order.createAt.toDate().toLocaleString("vi-VN");

      let statusText = "";
      let statusClass = "";

      if (order.status == 0) {
        statusText = " Đang xử lý";
        statusClass = "order-status-processing";
      }

      if (order.status == 1) {
        statusText = " Hoàn thành";
        statusClass = "order-status-done";
      }

      if (order.status == 2) {
        statusText = " Đã hủy";
        statusClass = "order-status-cancel";
      }

      html += `

<div class="order-card">

<div class="order-left">
<img src="${order.product.imageUrl}" class="order-img">
</div>

<div class="order-center">

<h4 class="order-title">${order.product.name}</h4>

<p class="order-price">Giá: ${priceFormat}</p>

<p class="order-qty">Số lượng: ${order.quantity}</p>

<p class="order-total">Tổng tiền: ${totalFormat}</p>

<div class="order-date">
 ${date}
</div>

</div>

<div class="order-right">

<p class="order-status ${statusClass}">
${statusText}
</p>

${
  order.status == 0
    ? `<button class="cancel-btn" data-id="${id}">
Hủy đơn
</button>`
    : ""
}

</div>

</div>

`;
    });

    document.getElementById("order-list").innerHTML =
      html || "<p style='text-align:center'>Chưa có đơn hàng</p>";

    document.getElementById("total-money").innerText = new Intl.NumberFormat(
      "vi-VN",
      { style: "currency", currency: "VND" },
    ).format(totalMoney);

    addCancelEvent();
  } catch (error) {
    console.log("Lỗi khi load orders:", error);
  }
};

// huy don hang
const addCancelEvent = () => {
  document.querySelectorAll(".cancel-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const orderId = btn.dataset.id;

      if (!confirm("Bạn có chắc muốn hủy đơn?")) return;

      try {
        // lấy đơn hàng
        const orderRef = doc(db, "orders", orderId);
        const orderSnap = await getDoc(orderRef);

        if (!orderSnap.exists()) return;

        const order = orderSnap.data();

        if (order.status != 0) {
          alert("Đơn này không thể hủy");
          return;
        }

        // tính tiền hoàn
        const refundMoney = order.product.price * order.quantity;

        // tìm user
        const email = userSession.user.email;

        const q = query(collection(db, "users"), where("email", "==", email));

        const userSnap = await getDocs(q);

        userSnap.forEach(async (userDoc) => {
          const userData = userDoc.data();

          const newBalance = userData.blance + refundMoney;

          // cộng tiền ví
          await updateDoc(doc(db, "users", userDoc.id), {
            blance: newBalance,
          });
        });

        // cập nhật trạng thái đơn
        await updateDoc(orderRef, {
          status: 2,
        });

        alert("Hủy đơn thành công - tiền đã hoàn về ví");

        // ==========================
        // lấy lịch sử mua hàng (Đã fix gộp sản phẩm và trừ tiền tích lũy)
        // ==========================

        const loadOrders = async () => {
          if (!userSession) {
            alert("Vui lòng đăng nhập");
            window.location.href = "login.html";
            return;
          }

          try {
            const email = userSession.user.email;
            const q = query(
              collection(db, "orders"),
              where("author", "==", email),
              orderBy("createAt", "desc"),
            );

            const querySnapshot = await getDocs(q);
            let totalMoney = 0;

            // Sử dụng Object để gộp sản phẩm giống nhau
            // Key sẽ là Product Name hoặc Product ID
            const groupedOrders = {};

            querySnapshot.forEach((docSnap) => {
              const order = docSnap.data();
              const id = docSnap.id;
              const productId = order.product.name; // Hoặc dùng ID nếu có: order.product.id

              const price = order.product.price;
              const total = price * order.quantity;

              // FIX 1: Chỉ cộng vào tổng tích lũy nếu đơn hàng đã HOÀN THÀNH (status == 1)
              // Nếu bạn muốn tính cả đơn đang xử lý thì đổi thành: if(order.status != 2)
              if (order.status == 1) {
                totalMoney += total;
              }

              // FIX 2: Logic gộp sản phẩm giống nhau
              if (!groupedOrders[productId]) {
                // Nếu sản phẩm chưa có trong danh sách nhóm, tạo mới
                groupedOrders[productId] = {
                  ...order,
                  orderIds: [id], // Lưu lại danh sách ID đơn để có thể hủy (nếu cần)
                  totalQuantity: order.quantity,
                  totalPrice: total,
                  latestDate: order.createAt.toDate(),
                  statusList: [order.status],
                };
              } else {
                // Nếu đã tồn tại, cộng dồn số lượng và tiền
                groupedOrders[productId].totalQuantity += order.quantity;
                groupedOrders[productId].totalPrice += total;
                // Giữ lại trạng thái của đơn mới nhất hoặc xử lý tùy ý
              }
            });

            let html = "";

            // Render từ danh sách đã gộp
            Object.values(groupedOrders).forEach((item) => {
              const priceFormat = new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(item.product.price);
              const totalFormat = new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(item.totalPrice);
              const date = item.latestDate.toLocaleString("vi-VN");

              let statusText = "";
              let statusClass = "";

              // Hiển thị trạng thái dựa trên đơn hàng cuối cùng
              if (item.status == 0) {
                statusText = " Đang xử lý";
                statusClass = "order-status-processing";
              } else if (item.status == 1) {
                statusText = " Hoàn thành";
                statusClass = "order-status-done";
              } else {
                statusText = " Đã hủy";
                statusClass = "order-status-cancel";
              }

              html += `
        <div class="order-card">
          <div class="order-left">
            <img src="${item.product.imageUrl}" class="order-img">
          </div>
          <div class="order-center">
            <h4 class="order-title">${item.product.name} (Tổng đã mua)</h4>
            <p class="order-price">Đơn giá: ${priceFormat}</p>
            <p class="order-qty">Tổng số lượng: ${item.totalQuantity}</p>
            <p class="order-total">Tổng tiền: ${totalFormat}</p>
            <div class="order-date"> Gần nhất: ${date}</div>
          </div>
          <div class="order-right">
            <p class="order-status ${statusClass}">${statusText}</p>
            ${item.status == 0 ? `<button class="cancel-btn" data-id="${item.orderIds[0]}">Hủy đơn gần nhất</button>` : ""}
          </div>
        </div>
      `;
            });

            document.getElementById("order-list").innerHTML =
              html || "<p style='text-align:center'>Chưa có đơn hàng</p>";

            // Hiển thị tổng tiền đã được lọc (không tính đơn hủy)
            document.getElementById("total-money").innerText =
              new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(totalMoney);

            addCancelEvent();
          } catch (error) {
            console.log("Lỗi khi load orders:", error);
          }
        };
        loadUserBalance();
      } catch (error) {
        console.log(error);
      }
    });
  });
};
