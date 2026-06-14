const cl = console.log

const spinner = document.getElementById('spinner')

const BASE_URL = `https://jsonplaceholder.typicode.com`
const TODO_URL = `${BASE_URL}/todos`

const todoForm = document.getElementById('todoForm')
const titleControl = document.getElementById('title')
const userIdControl = document.getElementById('userId')
const completedControl = document.getElementById('completed')
const addTodoBtn = document.getElementById('addTodoBtn')
const updateTodoBtn = document.getElementById('updateTodoBtn')

let todosArr = []
let updateId = null

function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}

fetchTodos()

function createTodoCards(arr){
    const todoContainer = document.getElementById('todoContainer')
    let result = ''

    arr.forEach(todo => {
        result += `
            <div class="col-md-3 mb-3" id="${todo.id}">
                <div class="card todo-card h-100">

                    <div class="card-header">
                        <h3>${todo.title}</h3>
                    </div>

                    <div class="card-body">
                        <p>User Id : ${todo.userId}</p>
                        <p class="${todo.completed ? 'completed' : 'pending'}">
                            ${todo.completed ? 'Completed' : 'Pending'}
                        </p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-info">
                            Edit
                        </button>

                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>
                    </div>

                </div>
            </div>
        `
    })

    todoContainer.innerHTML = result
}

function fetchTodos(){
    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    xhr.open('GET', TODO_URL)
    xhr.send(null)

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let data = JSON.parse(xhr.response)

            todosArr = [...data]

            createTodoCards(data.reverse())

            spinner.classList.add('d-none')
        }else{
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }

    xhr.onerror = function(){
        spinner.classList.add('d-none')
        snackbar('Something went wrong', 'error')
    }
}

function onTodoSubmit(eve){
    eve.preventDefault()

    if(!titleControl.value.trim() || !userIdControl.value){
        Swal.fire({
            title: 'All Fields Are Required',
            text: 'Please fill all the fields before submitting.',
            icon: 'warning',
            confirmButtonText: 'OK'
        })
        return
    }

    let TODO_OBJ = {
        title: titleControl.value,
        userId: userIdControl.value,
        completed: completedControl.checked
    }

    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    xhr.open('POST', TODO_URL)
    xhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8')
    xhr.send(JSON.stringify(TODO_OBJ))

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)

            res.title = TODO_OBJ.title
            res.userId = TODO_OBJ.userId
            res.completed = TODO_OBJ.completed

            todoForm.reset()

            let col = document.createElement('div')
            col.className = 'col-md-3 mb-3'
            col.id = res.id

            col.innerHTML = `
                <div class="card todo-card h-100">

                    <div class="card-header">
                        <h3>${res.title}</h3>
                    </div>

                    <div class="card-body">
                        <p>User Id : ${res.userId}</p>
                        <p class="${res.completed ? 'completed' : 'pending'}">
                            ${res.completed ? 'Completed' : 'Pending'}
                        </p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-info">
                            Edit
                        </button>

                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>
                    </div>

                </div>
            `

            const todoContainer = document.getElementById('todoContainer')
            todoContainer.prepend(col)

            spinner.classList.add('d-none')
            snackbar('New todo created successfully !!!', 'success')
        }else{
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }

    xhr.onerror = function(){
        spinner.classList.add('d-none')
        snackbar('Something went wrong', 'error')
    }
}

function onEdit(ele){
    updateId = ele.closest('.col-md-3').id

    let EDIT_URL = `${BASE_URL}/todos/${updateId}`

    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    xhr.open('GET', EDIT_URL)
    xhr.send(null)

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)

            titleControl.value = res.title
            userIdControl.value = res.userId
            completedControl.checked = res.completed

            addTodoBtn.classList.add('d-none')
            updateTodoBtn.classList.remove('d-none')

            spinner.classList.add('d-none')
        }else{
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }
}

function onUpdateTodo(){
    if(!titleControl.value.trim() || !userIdControl.value){
        Swal.fire({
            title: 'All Fields Are Required',
            text: 'Please fill all the fields before updating.',
            icon: 'warning',
            confirmButtonText: 'OK'
        })
        return
    }

    let UPDATE_OBJ = {
        title: titleControl.value,
        userId: userIdControl.value,
        completed: completedControl.checked
    }

    spinner.classList.remove('d-none')

    let UPDATE_URL = `${BASE_URL}/todos/${updateId}`

    let xhr = new XMLHttpRequest()

    xhr.open('PATCH', UPDATE_URL)
    xhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8')
    xhr.send(JSON.stringify(UPDATE_OBJ))

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let card = document.getElementById(updateId)

            card.querySelector('h3').innerHTML = UPDATE_OBJ.title
            card.querySelector('.card-body').innerHTML = `
                <p>User Id : ${UPDATE_OBJ.userId}</p>
                <p class="${UPDATE_OBJ.completed ? 'completed' : 'pending'}">
                    ${UPDATE_OBJ.completed ? 'Completed' : 'Pending'}
                </p>
            `

            todoForm.reset()

            updateId = null

            addTodoBtn.classList.remove('d-none')
            updateTodoBtn.classList.add('d-none')

            spinner.classList.add('d-none')
            snackbar('Todo updated successfully !!!', 'success')
        }else{
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }
}

function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-3').id

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this todo?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove',
        cancelButtonText: 'Cancel'
    }).then(result => {
        if(result.isConfirmed){
            spinner.classList.remove('d-none')

            let REMOVE_URL = `${BASE_URL}/todos/${REMOVE_ID}`

            let xhr = new XMLHttpRequest()

            xhr.open('DELETE', REMOVE_URL)
            xhr.send(null)

            xhr.onload = function(){
                if(xhr.status >= 200 && xhr.status <= 299){
                    document.getElementById(REMOVE_ID).remove()

                    spinner.classList.add('d-none')
                    snackbar('Todo removed successfully !!!', 'success')
                }else{
                    spinner.classList.add('d-none')
                    snackbar('Something went wrong', 'error')
                }
            }
        }
    })
}

todoForm.addEventListener('submit', onTodoSubmit)
updateTodoBtn.addEventListener('click', onUpdateTodo)