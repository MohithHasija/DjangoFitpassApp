import requests
url = "https://typicode.com"
url = "https://jsonplaceholder.typicode.com/photos/2"
response = requests.get(url)

if response.status_code == 200:
    data = response.json()  # Now parses valid JSON into a dictionary
    print("Title:", data["title"])
    print("url:", data["url"])
else:
    print("Failed with status code:", response.status_code)