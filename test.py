import requests
import bcrypt

# pass_bytes = 'jsac'.encode('utf-8')

# hash = bcrypt.hashpw(pass_bytes, bcrypt.gensalt())
# print("Stored Hash:", hash.decode('utf-8'))

# input_pass = 'fdfssd'.encode('utf-8')

# if bcrypt.checkpw(input_pass, hash):
#     print("Password is correct!")
# else:
#     print("Password is incorrect!")
data = {
    "name": "Justin Brenan Sacdalan",
    "email": "jsac@rtu.edu.ph",
    "year": 2,
    "program": "Computer Science",
    "block_sec_code": "CEIT-03-401A",
    "password": "jsac"
}
result = requests.post("http://localhost:8000/api/students/create", json=data)
print(result.status_code)
print(result.json())

