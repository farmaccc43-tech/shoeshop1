import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

import { db } from "./firebase-config.js";

/* FAQ */

const questions = [
  {
    key: ["ship", "giao hàng", "freeship"],
    answer: "Shop giao hàng toàn quốc từ 2-5 ngày."
  },
  {
    key: ["đổi size", "đổi trả"],
    answer: "Shop hỗ trợ đổi size trong 7 ngày."
  },
  {
    key: ["cod"],
    answer: "Shop hỗ trợ thanh toán COD."
  },
  {
    key: ["size"],
    answer: "Bạn hãy gửi chiều dài bàn chân để shop tư vấn size nhé."
  },

  // Giá sản phẩm
  {
    key: ["giá", "bao nhiêu", "bao nhieu", "price"],
    answer: "Bạn hãy gửi tên mẫu giày để shop báo giá chính xác nhé."
  },

  // Tình trạng hàng
  {
    key: ["còn hàng", "con hang", "available"],
    answer: "Bạn gửi tên hoặc ảnh mẫu giày để shop kiểm tra còn hàng nhé."
  },

  // Hàng chính hãng
  {
    key: ["real", "chính hãng", "authentic"],
    answer: "Shop cam kết sản phẩm đúng như mô tả và kiểm tra kỹ trước khi giao."
  },

  // Thời gian giao hàng
  {
    key: ["bao lâu", "mấy ngày", "khi nào nhận"],
    answer: "Thời gian giao hàng thường từ 2-5 ngày tùy khu vực."
  },

  // Kiểm tra hàng
  {
    key: ["kiểm tra hàng", "xem hàng"],
    answer: "Bạn có thể kiểm tra ngoại quan sản phẩm trước khi thanh toán nhé."
  },

  // Freeship
  {
    key: ["free ship", "miễn phí ship", "freeship không"],
    answer: "Shop thường có freeship cho đơn hàng theo chương trình khuyến mãi."
  },

  // Khuyến mãi
  {
    key: ["sale", "khuyến mãi", "giảm giá"],
    answer: "Shop đang có nhiều chương trình giảm giá, bạn xem tại mục sản phẩm nổi bật nhé."
  },

  // Chất liệu
  {
    key: ["chất liệu", "material"],
    answer: "Giày được làm từ chất liệu bền đẹp, êm chân và thoáng khí."
  },

  // Giày đá bóng
  {
    key: ["đá bóng", "sân cỏ", "tf", "fg"],
    answer: "Shop có giày đá bóng sân cỏ nhân tạo TF và sân cỏ tự nhiên FG nhé."
  },

  // Màu sắc
  {
    key: ["màu", "color", "màu sắc"],
    answer: "Nhiều mẫu có nhiều màu khác nhau, bạn hãy gửi mẫu để shop tư vấn."
  },

  // Bảo hành
  {
    key: ["bảo hành", "bao hanh"],
    answer: "Shop hỗ trợ bảo hành lỗi sản xuất theo chính sách riêng của từng sản phẩm."
  },

  // Theo dõi đơn hàng
  {
    key: ["mã vận đơn", "theo dõi đơn", "tracking"],
    answer: "Bạn gửi số điện thoại đặt hàng để shop kiểm tra vận đơn nhé."
  },

  // Thanh toán
  {
    key: ["thanh toán", "chuyển khoản", "banking"],
    answer: "Shop hỗ trợ COD và chuyển khoản ngân hàng."
  },

  // Đặt hàng
  {
    key: ["đặt hàng", "mua hàng", "order"],
    answer: "Bạn chọn mẫu giày, size rồi nhắn shop để xác nhận đơn nhé."
  },

  // Hủy đơn
  {
    key: ["hủy đơn", "cancel"],
    answer: "Bạn hãy liên hệ sớm để shop hỗ trợ hủy đơn trước khi giao hàng."
  },

  // Vệ sinh giày
  {
    key: ["vệ sinh", "giặt giày", "clean"],
    answer: "Bạn nên vệ sinh bằng khăn mềm và tránh ngâm nước quá lâu để giữ độ bền."
  },

  // Giày cho học sinh
  {
    key: ["đi học", "học sinh", "đi chơi"],
    answer: "Shop có nhiều mẫu giày phù hợp đi học, đi chơi và thể thao."
  },

  // Tư vấn size nam nữ
  {
    key: ["size nam", "size nữ"],
    answer: "Bạn gửi chiều dài bàn chân để shop tư vấn size nam/nữ chuẩn nhất nhé."
  },

  // Hỗ trợ khách
  {
    key: ["admin", "nhân viên", "tư vấn"],
    answer: "Nếu cần hỗ trợ thêm bạn hãy để lại tin nhắn, nhân viên sẽ phản hồi sớm nhé."
  },

  // Cảm ơn
  {
    key: ["cảm ơn", "thanks", "thank you"],
    answer: "Shop cảm ơn bạn đã quan tâm và ủng hộ ❤️"
  },

  // Chào hỏi
  {
    key: ["xin chào", "hello", "hi", "shop ơi"],
    answer: "Xin chào 👋 Shop có thể hỗ trợ gì cho bạn?"
  }
];

/* SESSION */

let customerId = localStorage.getItem("customer_chat_id");

if (!customerId) {
  customerId = "KH_" + Date.now();
  localStorage.setItem("customer_chat_id", customerId);
}

/* HTML */

const chatHTML = `
<div class="floating-contact">

  <a href="https://zalo.me" target="_blank" class="zalo-btn">
    <img src="https://upload.wikimedia.org/wikipedia/commons/9/91/Icon_of_Zalo.svg" alt="Zalo">
  </a>

  <a href="https://m.me" target="_blank" class="messenger-btn">
    <i class="fab fa-facebook-messenger"></i>
  </a>

</div>

<div class="chat-toggle" id="chat-toggle">
  💬
</div>

<div class="chatbox hidden" id="chatbox">

  <div class="chat-header">
    <span>Hỗ trợ khách hàng</span>
    <button id="close-chat">✖</button>
  </div>

  <div class="chat-body" id="chat-body"></div>

  <div class="chat-footer">

    <input
      type="text"
      id="chat-input"
      placeholder="Nhập tin nhắn..."
    />

    <button id="send-chat">
      Gửi
    </button>

  </div>

</div>
`;

document.body.insertAdjacentHTML("beforeend", chatHTML);

const chatbox = document.getElementById("chatbox");
const toggleBtn = document.getElementById("chat-toggle");
const closeBtn = document.getElementById("close-chat");
const body = document.getElementById("chat-body");
const input = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-chat");

toggleBtn.onclick = () => {
  chatbox.classList.remove("hidden");
  toggleBtn.style.display = "none";
};

closeBtn.onclick = () => {
  chatbox.classList.add("hidden");
  toggleBtn.style.display = "flex";
};

const addMessage = (message, type = "bot-msg") => {
  body.innerHTML += `
    <div class="${type}">
      ${message}
    </div>
  `;

  body.scrollTop = body.scrollHeight;
};

const sendMessage = async () => {

  const message = input.value.trim();

  if (!message) return;

  addMessage(message, "user-msg");

  input.value = "";

  let foundAnswer = null;

  for (const q of questions) {

    for (const k of q.key) {

      if (message.toLowerCase().includes(k)) {
        foundAnswer = q.answer;
        break;
      }
    }

    if (foundAnswer) break;
  }

  if (foundAnswer) {

    setTimeout(() => {
      addMessage(foundAnswer);
    }, 300);

  } else {

    addMessage("Câu hỏi khó hơn đã được chuyển tới admin ❤️");

    await addDoc(collection(db, "customer_messages"), {
      customerId,
      question: message,
      answer: "",
      status: 0,
      createdAt: new Date()
    });

  }

};

sendBtn.addEventListener("click", sendMessage);

input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    sendMessage();
  }
});

/* Lắng nghe phản hồi admin */

const q = query(
  collection(db, "customer_messages"),
  orderBy("createdAt", "asc")
);

let answeredIds = [];

onSnapshot(q, (snapshot) => {

  snapshot.forEach((docSnap) => {

    const data = docSnap.data();

    if (
      data.customerId === customerId &&
      data.answer &&
      !answeredIds.includes(docSnap.id)
    ) {

      answeredIds.push(docSnap.id);

      addMessage("👨‍💼 Admin: " + data.answer);

    }

  });

});
