import psycopg2 as psy

try:
    connection = psy.connect(
        user="postgres",
        password="3112",
        host="localhost",
        port="5432",
        database="hackathon"
    )

    cursor = connection.cursor()
    print("Connection established")
    
    
    #cursor.execute("SELECT * FROM users WHERE id = 1;")
    #record = cursor.fetchone()
    #print("User info: ", record)

    def callPost():
        id = 0
        largestId = cursor.execute("SELECT MAX(id) FROM post")
        while(id < largestId):
            cursor.execute("SELECT titre, image, texte FROM post WHERE id =", largestId - id)
            post = cursor.fetchall()
            print(post)
            id += 1
    #test
    callPost()
    




except Exception as error:
    print("Error connecting to PostgreSQL:", error)
finally:
    if 'cursor' in locals() and cursor:
        cursor.close()
    if 'connection' in locals() and connection:
        connection.close()
        print("PostgreSQL connection is closed")

