async function initializeLogin() {
    var email = document.getElementById('emailLogin').value
    var senha = document.getElementById('senhaLogin').value
    try {
        const response = await fetch('./engine/users.json')
        const users = await response.json()
        const userValided = users.find(u => u.email === email && u.senha === senha)
        if (userValided) {
            var usuariosSalvos = JSON.parse(localStorage.getItem('usuariosFiel') || '[]')
            var usuarioSalvo = usuariosSalvos.find(u => u.email === email)
            if (usuarioSalvo) { userValided.pontos = usuarioSalvo.pontos; userValided.saldo = usuarioSalvo.saldo; userValided.extrato = usuarioSalvo.extrato }
            localStorage.setItem('usuarioAtual', JSON.stringify(userValided))
            window.location.href = './dashboard.html'
        } else { alert('E-mail ou senha incorretos.') }
    } catch (e) { console.error(e); alert('Não foi possível carregar os usuários. Abra o site pelo Live Server.') }
}
function storageUsersInfo() {
    const userLoged = JSON.parse(localStorage.getItem('usuarioAtual'))
    if (!userLoged) { window.location.href='./index.html'; return }
    if (userLoged.photoUrl != '') { document.getElementById('login-img').innerHTML = `<img src="${userLoged.photoUrl}" class="img-fluid rounded-start" alt="Foto do usuário" width="100%">` }
    else { document.getElementById('login-img').innerHTML = `<img src="./assets/logo_claro.png" class="img-fluid rounded-start" alt="Fiel Pontos" width="100%">` }
    document.getElementById('login-name').innerText=userLoged.name
    document.getElementById('login-email').innerText=userLoged.email
    document.getElementById('login-date').innerText=new Date().toLocaleDateString('pt-BR')
    var extrato='<ol class="list-group list-group-numbered">'
    for (let i=0;i<userLoged.extrato.length;i++) { extrato += `<li class="list-group-item d-flex justify-content-between align-items-start"><div class="ms-2 me-auto"><div class="fw-bold">${textoSeguro(userLoged.extrato[i].descricao)}</div>[${userLoged.extrato[i].data}]</div><span class="badge text-bg-primary rounded-pill">${userLoged.extrato[i].valor>0?'+':''}${userLoged.extrato[i].valor} pontos</span></li>` }
    extrato+='</ol>'
    var pontos=`<div class="badge text-bg-success text-wrap" >Pontos: ${userLoged.pontos}</div>`
    var saldo=`<div class="badge text-bg-info text-wrap" >Saldo: ${userLoged.saldo}</div>`
    document.getElementById('login-extrato').innerHTML=extrato; document.getElementById('login-menu').innerHTML=extrato; document.getElementById('conta').innerHTML=pontos+saldo
    document.getElementById('pontos-atual').innerText=userLoged.pontos
}
function cadastrarPontos() {
    var user=JSON.parse(localStorage.getItem('usuarioAtual')); var desc=document.getElementById('descricaoPontos').value.trim(); var val=Number(document.getElementById('valorPontos').value)
    if(!desc||!Number.isSafeInteger(val)||val<=0){alert('Preencha a descrição e uma quantidade de pontos válida.');return}
    user.pontos=(parseInt(user.pontos)||0)+val; user.extrato.unshift({id:user.extrato.length+1,data:new Date().toLocaleDateString('pt-BR'),descricao:desc,valor:val}); salvarUsuario(user); document.getElementById('descricaoPontos').value='';document.getElementById('valorPontos').value='';storageUsersInfo();alert('Pontos adicionados!')
}
function resgatarPontos() {
    var user=JSON.parse(localStorage.getItem('usuarioAtual'));var val=Number(document.getElementById('valorResgate').value);var desc=document.getElementById('descricaoResgate').value.trim()
    if(!Number.isSafeInteger(val)||val<=0||!desc){alert('Informe a recompensa e uma quantidade válida.');return}if(val>user.pontos){alert('Você não tem pontos suficientes.');return}
    user.pontos-=val;user.extrato.unshift({id:user.extrato.length+1,data:new Date().toLocaleDateString('pt-BR'),descricao:'Resgate: '+desc,valor:-val});salvarUsuario(user);document.getElementById('descricaoResgate').value='';document.getElementById('valorResgate').value='';storageUsersInfo();alert('Resgate demonstrativo registrado!')
}
function salvarUsuario(user){localStorage.setItem('usuarioAtual',JSON.stringify(user));var arr=JSON.parse(localStorage.getItem('usuariosFiel')||'[]');var i=arr.findIndex(u=>u.email===user.email);if(i>=0)arr[i]=user;else arr.push(user);localStorage.setItem('usuariosFiel',JSON.stringify(arr))}
function sairConta(){localStorage.removeItem('usuarioAtual');window.location.href='./index.html'}

function textoSeguro(texto) {
    var elemento = document.createElement('div')
    elemento.textContent = texto
    return elemento.innerHTML
}
document.addEventListener('DOMContentLoaded', function () {
    var sair = document.getElementById('sign_out')
    if (sair) sair.addEventListener('click', sairConta)
})
