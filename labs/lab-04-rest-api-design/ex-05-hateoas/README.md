# Exercise 04.05: HATEOAS (Hypermedia as the Engine of Application State)

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Make your API discoverable by including hypermedia links in the response.

## 📋 Scenario
Clients are hardcoding URLs (e.g., `/books/123/checkout`). If you change the URL structure, clients break. You want to provide links dynamically.

## 📝 Requirements
1.  Return a `_links` array with each resource.
2.  Include `self`, `update`, `delete` links for individual books.
3.  Include `create` link for the book list.
4.  Conditionally include links (e.g., don't show `delete` if the user is not an admin - *optional for this lab*).

## 🚀 Instructions
1.  Create a `LinkDto` class (Href, Rel, Method).
2.  Create a base class `ResourceDto` that contains `List<LinkDto> Links`.
3.  Update `BookDto` to inherit from `ResourceDto`.
4.  Create a service or helper method to generate links for a `Book`.
    *   Use `Url.Link` or `LinkGenerator` to generate absolute URLs.
5.  Inject links into the response before returning.

## ✅ Verification
- `GET /books/1` returns:
```json
{
  "id": 1,
  "title": "Dune",
  "_links": [
    { "rel": "self", "href": "http://localhost/books/1", "method": "GET" },
    { "rel": "delete", "href": "http://localhost/books/1", "method": "DELETE" }
  ]
}
```
