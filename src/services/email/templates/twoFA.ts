export async function template2FA(twoFA: string) {
  return `<div style="border-radius:20px; float:left; margin:1%; width:96%;
              text-align:center; height:96%; background-color:#e9dfd3;">
            <div style="font-size:30px; font-weight:500; padding:20px;
                background-color:#d19f6c; color:#e9dfd3; border-radius:0 0 20px 0;">
              Insira esse Código para autorizar o seu acesso.
            </div>
            <div style="width:30%; height:20%; margin:15% auto 0;
                background:#fafafa; border-radius:0 0 20px 0;
                border:1px solid #d19f6c; color:#d19f6c;
                display:flex; justify-content:center; align-items:center;
                font-size:24px;">
              ${twoFA}
            </div>
          </div>`;
}
