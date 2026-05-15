# CSCI 2170: Intro to Server-Side Scripting

Fall semester 2025

## Assignment

* Assignment 3

## Developer info

* Full name: Anshdeep Bhachoo
* B00/B01 number: B00930953
* Dal email address: an271566@dal.ca

## Gitlab assignment folder

* Link to the Gitlab project folder: https://git.cs.dal.ca/courses/2025-Fall/csci-2170/assignments/a3/bhachoo

## News/Article website 

This app is a news/article portal that lets users view latest articles from a database. It also allows users to login to view premium articles.

List of features implemented: 
* Article carousel + article pages:
    * On the home page on "/" you can view the carousel containing all the articles that are dynamically loaded by the database
    * These articles contain the title of the article and a teaser regarding the content
    * When you click "read more" you can view the article on the article page where you can view the article

* Registration and Login
    * You can register as a new user or choose to login once you are on either the home page or the article page
    * both the registration and login pages check information in the "users" table in the database and accordingly validate
    * after logging in you are returned to the page you were last on before logging in
    * a session is started on the time of login, that remembers you even if you exit the page

* Paywall
    * Articles are split into premium and free articles 
    * free articles can be viewed without logging in but to view premium articles you must login
    * If you view the article without logging in you can only see the teaser of the article with a message suggesting you to login

APIs created:
* "/" -> routes you to the home page 
* "/article/:slug" -> routes you to the article page with a sepcific slug
* "/registration" -> routes you to the registraion page 
* "/login" -> routes you to the login page
* "/logout" -> makes user logout and destroys session
* "/add-user" -> lets you save your details to the database and register as a new user
* "/login-user" -> lets you login by verifying credentials through teh database and starting a session

Notes or considerations:
* currently the app implements synchronous server side routing which crowds up the server side scripts since I used express

* what I would do differently is create a custom template engine or something like ejs to handle templating if I want to keep the synchronous server side routing, or I would switch it to being fetched/asynchronous from the client side. 

## Setup and test instructions

* Steps to set up and run the application

* Setup:
    * clone the repo from the link provided above
    * open xampp and start the mysql server
    * open the project and run "node/nodemon backend/server.js"
    * now visit the port listed by node and you should be on the home page

* Tests

    * test 1: Test the routing 
        * view the article carousel and choose the article you like by clicking on "read more"
        * click on the top-left user icon and click either login or register based on the account you have, and it should successfully route you to those pages
        * while on those pages you can go back to the home page by clicking the "home" icon on the top-left of those pages

    * test 2: Test the registration and login
        * For registration, choose a username and password
        * notice any error messages you get on invalid credentials 
        * on successful registration you should successfully be redirected to the login page to login 

        * for login, login using the username and password you used to register or use: username: johndoe@example.com
        password: John Doe 123456789#
        * after successfully logging in you should be redirected back to the page you were on, and you should be able to see the email you logged in as on the top left.
        * to logout, click your user icon and click logout. Notice that logout is only visible if you're logged in otherwise you see "login" and "registration"

    * test 3: Test the paywall 
        * on the article pages, when you're logged out, view articles and you should see some articles blocked by a teaser asking you to login to view the full content
        * Now login or register and login, and view the same article. The article should be visible now

## References/citations

1. W3Schools Online Web Tutorials. (n.d.). w3schools.com. https://www.w3schools.com
