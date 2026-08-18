document.addEventListener('DOMContentLoaded', () => {

    // -------------------------------------------------------------
    // 1. XỬ LÝ NÚT CHIA SẺ E-CARD
    // -------------------------------------------------------------
    const shareBtn = document.getElementById('shareBtn');

    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            const currentUrl = window.location.href;

            // Nếu trình duyệt hỗ trợ Web Share API (thường ở Mobile)
            if (navigator.share) {
                try {
                    await navigator.share({
                        title: 'E-Card Cá Nhân - Nguyễn Thị Kim Hạnh',
                        text: 'Hãy kết nối với mình qua E-Card này nhé!',
                        url: currentUrl
                    });
                } catch (error) {
                    // Bỏ qua lỗi khi người dùng bấm hủy chia sẻ (AbortError)
                    if (error.name !== 'AbortError') {
                        console.error('Lỗi chia sẻ:', error);
                    }
                }
            } else {
                // Nếu chạy trên máy tính, tự động copy link
                try {
                    await navigator.clipboard.writeText(currentUrl);
                    showToast('Đã sao chép liên kết E-Card!');
                } catch (err) {
                    showToast('Không thể sao chép liên kết!');
                    console.error('Lỗi sao chép:', err);
                }
            }
        });
    }

    // -------------------------------------------------------------
    // 2. XỬ LÝ POPUP CHỌN NGÂN HÀNG & MỞ APP
    // -------------------------------------------------------------
    const openBankModal = document.getElementById('openBankModal');
    const closeBankModal = document.getElementById('closeBankModal');
    const bankModal = document.getElementById('bankModal');
    const copyStkBtn = document.getElementById('copyStkBtn');
    const stkElement = document.getElementById('stkText');

    // Cấu hình thông tin tài khoản ngân hàng thụ hưởng (TPBank)
    const BANK_CODE = 'BIDV';                   // Mã ngân hàng TPBank
    const ACCOUNT_NAME = 'CONG TY CO PHAN THUONG MAI DICH VU NONG NGHIEP VUON TAO CO'; // Tên chủ tài khoản (viết hoa không dấu)

    // Hàm lấy số tài khoản trực tiếp từ HTML để tránh sai lệch thông tin
    const getStkText = () => stkElement ? stkElement.innerText.trim() : '8640054112';

    // Bật / Tắt Popup Ngân Hàng
    if (openBankModal && bankModal) {
        openBankModal.addEventListener('click', () => {
            bankModal.classList.add('active');
        });

        // Đóng Popup khi bấm nút X (kiểm tra an toàn null)
        if (closeBankModal) {
            closeBankModal.addEventListener('click', () => {
                bankModal.classList.remove('active');
            });
        }

        // Đóng Popup khi bấm ra ngoài vùng trắng
        bankModal.addEventListener('click', (e) => {
            if (e.target === bankModal) {
                bankModal.classList.remove('active');
            }
        });
    }

    // Nút sao chép STK thủ công trong Popup (Kèm hiệu ứng đổi icon)
    if (copyStkBtn) {
        copyStkBtn.addEventListener('click', async () => {
            const stkText = getStkText();
            if (!stkText) return;

            try {
                await navigator.clipboard.writeText(stkText);

                // Hiệu ứng đổi icon thành dấu tích xanh lá khi copy thành công
                copyStkBtn.classList.remove('fa-copy');
                copyStkBtn.classList.add('fa-check');
                copyStkBtn.style.color = '#28a745';

                showToast('Đã sao chép STK: ' + stkText);

                // Trả về icon cũ sau 2 giây
                setTimeout(() => {
                    copyStkBtn.classList.remove('fa-check');
                    copyStkBtn.classList.add('fa-copy');
                    copyStkBtn.style.color = '';
                }, 2000);
            } catch (err) {
                console.error('Lỗi copy STK:', err);
            }
        });
    }

    // Xử lý khi chọn một App Ngân Hàng cụ thể
    const bankAppBtns = document.querySelectorAll('.bank-app-btn');
    bankAppBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            const appCode = btn.getAttribute('data-app');
            const stkText = getStkText();

            // Tự động copy STK trước khi chuyển app
            if (stkText && navigator.clipboard) {
                try {
                    await navigator.clipboard.writeText(stkText);
                } catch (err) {
                    console.error('Lỗi tự động copy STK:', err);
                }
            }

            // Chuyển hướng tới App Ngân Hàng kèm đầy đủ thông tin tài khoản thụ hưởng
            const vietQrUrl = `https://dl.vietqr.io/pay?app=${appCode}&ba=${BANK_CODE}@${stkText}&name=${encodeURIComponent(ACCOUNT_NAME)}`;
            window.location.href = vietQrUrl;
        });
    });

    // -------------------------------------------------------------
    // 3. THÔNG BÁO TỰ ĐỘNG MƯỢT MÀ (TOAST NOTIFICATION)
    // -------------------------------------------------------------
    function showToast(message) {
        let toast = document.getElementById('custom-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'custom-toast';
            toast.style.cssText = `
                position: fixed;
                bottom: 30px;
                left: 50%;
                transform: translateX(-50%);
                background-color: rgba(0, 0, 0, 0.85);
                color: #ffffff;
                padding: 10px 20px;
                border-radius: 20px;
                font-size: 13.5px;
                font-weight: 500;
                z-index: 9999;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                transition: opacity 0.3s ease;
                opacity: 0;
                pointer-events: none;
                white-space: nowrap;
            `;
            document.body.appendChild(toast);
        }

        toast.innerText = message;
        toast.style.opacity = '1';

        setTimeout(() => {
            toast.style.opacity = '0';
        }, 2200);
    }

});