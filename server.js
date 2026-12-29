require('dotenv').config();
//1. express 서버 설정
const express = require('express'); //express 기본 라우팅
const app = express(); //express 객체 생성
const port= 9070; //backend 기본 포트번호 설정
const bcrypt = require('bcrypt'); //해시암호화
const jwt = require('jsonwebtoken'); //인증시 토큰 생성을 위한 패키지
const SECRET_KEY = 'text'; //jwt 서명시 사용할 초기값(비밀키)

//2. 다른 시스템간 통신을 임시 허용(교차출처공유)
const cors = require('cors');//특정 출처 주소에서 요청한 내용 담기 위한 함수
app.use(cors());
//req.body를 제대로 읽으려면 app.use(cors()); 아래에 app.use(express.json())을 반드시 추가해야 함
//프론트앤드에서 넘겨받은 데이터를 json파일로 넘겨받기 위해 작성
app.use(express.json());

//3. mysql 데이터 정보
const mysql = require('mysql'); //sql변수 생성
const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

//4. 데이터 베이스 접속 오류시/접속 성공시 메세지 띄우기
connection.connect((err)=>{
  if(err){
    console.log('MySQL DB 연결 실패 :', err);
    return;
  }
  console.log('MySQL DB연결 성공');
});

//5. npm run dev 명령어 실행시 콘솔모드에 내용 출력하기
app.listen(port, ()=>{
  console.log('Listening....'); //백엔드 서버 동작중...
})

//localhost:9070
//6. 방법1. app.get
//1)Get 조회하기 Select ~ 
app.get('/', (req, res)=>{
  res.json('Excused from Backend');
});

//2)주소창에 localhost:9070/goods
app.get('/goods', (req, res)=>{
  connection.query('select * from goods order by g_code', (err, results)=>{
    if(err){
      console.log('쿼리문 오류: ', err);
      res.status(500).json({err:'DB 쿼리 오류'});
      return;
    }
    //성공시
    res.json(results); //json데이터 출력
  });
});

//2) UPDATE, 해당 자료 code값을 조회하여 goods수정 페이지의 프론트에 출력하기
app.get('/goods/:g_code', (req, res)=>{
  //해당 코드값을 변수에 담음
  const g_code = req.params.g_code;

  //g_code에 해당하는 데이터 조회
  connection.query(
    'select * FROM goods where g_code=?' , [g_code], (err, result)=>{
      //자료가 없는 경우
      if(err){
        console.log('조회 오류 : ', err);
        res.status(500).json({err:'상품 조회 실패'});
        return;
      }
      //데이터 조회 결과 데이터값이 하나도 없다면
      if(result.length==0){
        res.status(404).json({error:'해당 자료가 존재하지 않습니다.'});
        return;
      }
      //자료가 존재하는 경우
      res.json(result[0]); //하나만 반환함.
      console.log(result[0]);
    }
  )
})

//bookstore자료 조회하고 json데이터로 가져오기
app.get('/bookstore', (req, res)=>{
  connection.query('select * from book_store', (err, results)=>{
    if(err){
      console.log('쿼리문 오류: ', err);
      res.status(500).json({err:'DB 쿼리 오류'});
      return;
    }
    //성공시
    res.json(results); //book_store의 json데이터 출력
  });
});

//Update, bookstore/:code에 불러올 데이터 조회하기
app.get('/bookstore/:code', (req, res)=>{
  //코드값 저장
  const code = req.params.code;

  //쿼리문으로 code에 해당하는 데이터 조회
  connection.query(
    'select * from book_store where code=?' , [code], (err, result)=>{
      if(err){
        console.log('조회 오류 : ', err);
        res.status(500).json({err:'상품 조회 실패'});
        return;
      }
      //데이터 조회 결과 데이터값이 하나도 없는 경우
      if(result.length==0){
        res.status(404).json({error:'해당 자료가 존재하지 않습니다'});
        return;
      }
      //자료가 존재하는 경우
      res.json(result[0]);
      console.log(result[0])
    }
  )
})

//fruits자료 조회하고 json데이터로 가져오기
app.get('/fruits', (req, res)=>{
  connection.query('select * from fruits order by num desc', (err, results)=>{
    if(err){
      console.log('쿼리문 오류: ', err);
      res.status(500).json({err:'DB 쿼리 오류'});
      return;
    }
    //성공시
    res.json(results); //fruits의 json데이터 출력
  })
})

//Update, fruits/:num에 불러올 데이터 조회하기
app.get('/fruits/:num', (req, res)=>{
  //num값 저장
  const num = req.params.num;

  //쿼리문으로 num값에 해당하는 데이터 조회
  connection.query(
    `select * from fruits where num=?` , [num], (err, result)=>{
      if(err){
        console.log('조회 오류', err);
        res.status(500).json({err:'상품 조회 실패'});
        return;
      }
      //조회할 데이터가 하나도 없는 경우
      if(result.length==0){
        res.status(400).json({error:'조회할 자료가 존재하지 않습니다.'});
        return;
      }
      //자료 존재하고, 쿼리문이 정상 입력된 경우
      res.json(result[0]);
      console.log(result[0]);
    }
  )
})

//noodle자료 조회하고 json데이터로 가져오기
app.get('/noodle', (req, res)=>{
  connection.query('select * from noodle', (err, results)=>{
    if(err){
      console.log('쿼리문 오류: ', err);
      res.status(500).json({err:'DB 쿼리 오류'});
      return;
    }
    //성공시
    res.json(results); //book_store의 json데이터 출력
  });
});

//Update, noodle/:num에 불러올 데이터 조회하기
app.get('/noodle/:num', (req, res)=>{
  //num값 저장
  const num = req.params.num;

  //쿼리문으로 num값에 해당하는 데이터 조회
  connection.query(
    `select * from noodle where num=?` , [num], (err, result)=>{
      if(err){
        console.log('조회 오류', err);
        res.status(500).json({err:'상품 조회 실패'});
        return;
      }
      //조회할 데이터가 하나도 없는 경우
      if(result.length==0){
        res.status(404).json({error:'조회할 자료가 존재하지 않습니다.'});
        return;
      }
      //자료 존재하고, 쿼리문이 정상 입력된 경우
      res.json(result[0]);
      console.log(result[0]);
    }
  )
})

//question 데이터 조회하기(QuestionList)
app.get('/api2/question', (req, res)=>{
  connection.query('select * from question order by id desc', (err, result)=>{
    if(err){
      console.error('쿼리문 오류', err);
      res.status(500).json({error:'쿼리문 오류'});
      return;
    }
    res.json(result);
  })
})

//join2 데이터 조회
app.get('/join2', (req, res)=>{
  connection.query('select * from users2', (err, result)=>{
    if(err){
      console.error('쿼리문 오류', err);
      res.status(500).json({error:'쿼리문 오류'});
      return;
    }
    res.json(result);
  })
})

//2)POST 입력하기 Insert INTO ~
//app.post
//goods 상품 등록하기
app.post('/goods', (req, res)=>{
  //프론트앤드에서 보낸 데이터를 받음
  const {g_code, g_name, g_cost} = req.body;

  //데이터 유효성 검사
  if(!g_code||!g_name||!g_cost){
    return res.status(400).json({error : '필수 항목이 누락되었습니다. 다시 확인하세요.'})
  }

  //유효성 검사 통과시 쿼리문으로 데이터 입력 실행
  connection.query(
    'insert into goods (g_code, g_name, g_cost) values (?, ?, ?)', [g_code, g_name, g_cost], (err, result)=>{
      if(err){
        console.log('DB입력 실패 : ', err);
        res.status(500).json({error:'상품 등록 실패'});
        return;
      }
      //입력 성공시 json데이터로 돌려줌
      res.json({success:true, insertId:result.insertId});
    }
  )
})

//bookstore 상품 등록하기
app.post('/bookstore', (req, res)=>{
  //프론트앤드에서 보낸 데이터를 받음
  const {name, area1, area2, area3, book_cnt, owner_nm, tel_num} = req.body;

  //데이터 유효성 검사
  if(!name||!area1||!area2||!area3||!book_cnt||!owner_nm||!tel_num){
    return res.status(400).json({error : '필수 항목이 누락되었습니다. 다시 확인하세요.'})
  }

  //유효성 검사 통과시 쿼리문으로 데이터 입력 실행
  connection.query(
    'insert into book_store (name, area1, area2, area3, book_cnt, owner_nm, tel_num) values (?, ?, ?, ?, ?, ?, ?)', [name, area1, area2, area3, book_cnt, owner_nm, tel_num], (err, result)=>{
      if(err){
        console.log('DB입력 실패 : ', err);
        res.status(500).json({error:'상품 등록 실패'});
        return;
      }
      //입력 성공시 json데이터로 돌려주고
      res.json({success:true, insertId:result.insertId});
    }
  )
})

//fruits 상품 등록하기
app.post('/fruits', (req, res)=>{
  //프론트앤드에서 보낸 데이터 받을 객체 변수
  const {name, price, color, country} = req.body;

  //데이터 유효성 검사
  if(!name||!price||!color||!country){
    return res.status(400).json({error: '필수 항목이 누락되었습니다. 다시 확인해주세요.'});
  }

  //유효성 검사 통과시 쿼리문을 통해 상품 등록하기
  connection.query(`insert into fruits (name, price, color, country) values (?, ?, ?, ?)`, [name, price, color, country], (err, result) =>{
    if(err){
      //쿼리문 입력 실패시
      console.log('DB입력 실패 : ', err);
      res.status(500).json({error:'상품 등록 실패'});
      return;
    }
    res.json({success:true, insertId:result.insertId});
  })
})

//noodle 상품 등록하기
app.post('/noodle', (req, res)=>{
  const{name, company, kind, price, e_date} = req.body;

  //데이터 유효성검사
  if(!name||!company||!kind||!price||!e_date){
    return res.status(400).json({error:'필수 항목이 누락되었습니다. 다시 확인해주세요.'});
  }

  //유효성 검사 통과시 쿼리문을 통해 상품 등록
  connection.query('insert into noodle (name, company, kind, price, e_date) values (?, ?, ?, ?, ?)', [name, company, kind, price, e_date], (err, result)=>{
    if(err){
      console.log('DB입력 실패 : ', err);
      res.status(500).json({error:'상품 등록 실패'});
      return;
    }
    res.json({success:true, insertId:result.insertId});
  })
})

//join 회원정보 등록
app.post('/join', async(req, res)=>{
  const {username, password} = req.body;

  //유효성 검사
  if(!username || !password){
    return res.status(400).json({error: '모든 필수 항목을 입력해 주세요.'});
  }

  const hash = await bcrypt.hash(password, 10);//패스워드 hash 암호화시켜서 저장

  //db에 데이터 입력을 위한 쿼리문 작성
  connection.query('insert into users (username, password) values (?, ?)', [username, hash], (err)=>{
    //실패시 에러 띄우기
    if(err){
      if(err.code == 'ER_DUP_ENTRY'){
        return res.status(400).json({error:'이미 존재하는 아이디입니다.'});
      }
      return res.status(500).json({error:'회원가입 실패'});
    }
    //실패시 사용자 정보 가져오기
    res.json({success:true});
  })
})

//join2 회원정보 등록
app.post('/join2', async(req, res)=>{
  const {username, password, tel, email} = req.body;

  //유효성 검사
  if(!username || !password || !tel || !email){
    return res.status(400).json({error: '모든 필수 항목을 입력해 주세요.'});
  }

  const hash = await bcrypt.hash(password, 10); //패스워드 hash 암호화시켜 저장

  try{
    //db에 회원정보 등록을 위한 쿼리문 작성
    connection.query('insert into users2 (username, password, tel, email) values (?, ?, ?, ?)', [username, hash, tel, email], (err)=>{
      if(err){
        if(err.code == 'ER_DUP_ENTRY'){
          return res.status(400).json({error:'이미 존재하는 아이디입니다.'});
        }
        return res.status(500).json({error:'회원가입 실패'});
      }
      res.json({success:true});
    })
  }catch(err){
    console.log('비밀번호 해시 오류 : ', err);
    return res.status(500).json({error:'서버 오류가 발생하였습니다.'});
  }
  return;
})

//login 입력정보 처리
app.post('/login', (req, res)=>{
  //프론트앤드에서 넘겨받은 body값 변수에 담기
  const {username, password} = req.body;

  //쿼리문 작성하여 데이터가 일치하는지 조회하기
  connection.query('select * from users where username=?', [username], async(err, result)=>{
    if(err||result.length===0){//일치하는 자료가 없는 경우
      return res.status(401).json({error:'아이디 또는 비밀번호가 잘못 입력되었습니다.'});
    }
    //조회 성공시 데이터 저장
    const user = result[0];//조회된 첫번째 데이터

    //사용자가 입력한 pw, db에 있는 pw와 비교
    const isMatch = await bcrypt.compare(password, user.password);

    if(!isMatch){
      return res.status(401).json({error:'아이디 또는 비밀번호가 잘못 입력되었습니다.'});
    }
    //위 과정에서 id와 pw가 일치하면 토큰을 생성
    const token = jwt.sign({id:user.id, username:username}, SECRET_KEY, {expiresIn:'1h'});

    //토큰발급
    res.json({token});
  })
})

//login2 입력정보 처리
app.post('/login2', (req, res)=>{
  //프론트앤드에서 넘겨받은 body값 변수에 담기
  const {username, password} = req.body;

  //쿼리문 작성하여 데이터 일치하는지 조회하기
  connection.query(`select * from users2 where username=?`, [username], async(err, result)=>{
    if(err||result.length===0){//데이터가 없을 경우
      return res.status(401).json({error:'아이디 또는 비밀번호가 잘못되었습니다. 다시 한번 확인해주세요.'});
    }
    //데이터 조회 성공시 데이터 저장
    const user = result[0];

    //사용자가 입력한 pw를 dv에 있는 pw와 비교
    const isMatch = await bcrypt.compare(password, user.password);

    if(!isMatch){
      return res.status(401).json({error:'아이디 또는 비밀번호가 잘못되었습니다.'})
    }

    //입력 pw와 db에 등록된 pw가 일치시 토큰을 생성
    const token = jwt.sign({id:user.id, username:user.username}, SECRET_KEY, {expiresIn:'1h'});

    //토큰 발급하기
    res.json({token});
  })
})

//question 입력데이터 받아서 db에 입력하기
app.post('/api/question', (req, res)=>{
  //1. 변수 선언 및 받은 값 sql쿼리문으로 저장하기
  const {name, phone, email, content} = req.body;
  //유효성 검사
  if(!name||!phone||!email||!content){
    //데이터 중 하나라도 없다면 에러 출력
    return res.status(400).json({error:'필수 항목이 누락되었습니다.'});
  }
  //유효성 검사 통과시, 쿼리문 작성
  connection.query(`insert into question (name, phone, email, content) values (?, ?, ?, ?)`, [name, phone, email, content], (err, result)=>{
    if(err){
      console.log('DB입력 오류 : ', err); //에러 출력
      res.status(500).json({error:'문의사항 글 등록 실패'
    })}
    res.send('문의사항 등록완료');
  })
})


//3)DELETE 삭제하기 DELETE FROM ~
//app.delete
//goods 상품 삭제 - 삭제는 상품코드(g_code)를 기준으로 삭제
//-1- 해당 코드번호 받기
app.delete('/goods/:g_code', (req, res)=>{
  const g_code = req.params.g_code; //코드값 저장하기
  //-2- delete문을 사용하여 해당 데이터 삭제
  connection.query(
    'delete from goods where g_code=?',
    [g_code],
    (err, result)=>{
      if(err){
        console.log('삭제 오류 : ', err);
        res.status(500).json({error : '상품 삭제 실패'});
        return;
      }
      res.json({success:true}); //성공시 json데이터 다시 돌려줌
    }
  )
})

//bookstore 상품 삭제 - 삭제는 상품코드(code)를 기준으로 삭제
//-1- 해당 코드번호 받기
app.delete('/bookstore/:code', (req, res)=>{
  const code = req.params.code; //코드값 저장하기
  //-2- delete문을 사용하여 해당 데이터 삭제
  connection.query(
    'delete from book_store where code=?',
    [code],
    (err, result)=>{
      if(err){
        console.log('삭제 오류 : ', err);
        res.status(500).json({error : '상품 삭제 실패'});
        return;
      }
      res.json({success:true}); //성공시 json데이터 다시 돌려줌
    }
  )
})

//fruits 상품 삭제 - 삭제는 상품코드(num)기준으로 삭제
app.delete('/fruits/:num', (req, res)=>{
  const num = req.params.num; //코드값 저장하기
  //delete 쿼리문으로 데이터 삭제하기
  connection.query(`delete from fruits where num=?`, [num], (err, result)=>{
    if(err){
      console.log('삭제 오류 : ', err);
      res.status(500).json({error : '상품 삭제 실패'});
      return;
    }
    res.json({success:true}); //성공시 json데이터 재출력
  })
})

//noodle 상품 삭제 - 삭제는 상품코드(num)기준으로 삭제
app.delete('/noodle/:num', (req, res)=>{
  const num = req.params.num;
  connection.query(`delete from noodle where num=?`, [num], (err, result)=>{
    if(err){
      console.log('삭제 오류 : ', err);
      res.status(500).json({error : '상품 삭제 실패'});
      return;
    }
    res.json({success:true});
  })
})


//4)PUT 수정하기 UPDATE
//app.put
//goods 수정하기
app.put('/goods/:g_code', (req, res)=>{
  const g_code = req.params.g_code; //url주소 뒤에 붙는 파라미터값으로 가져오기
  const {g_name, g_cost} = req.body; //프론트엔드에서 넘겨받은 값

  //유효성검사
  if(!g_name||!g_cost){
    return res.status(400).json({error:'필수 항목이 누락되었습니다. 다시 확인 하세요.'});
  }

  //update쿼리문으로 데이터 수정하기
  connection.query('update goods set g_name=?, g_cost=? where g_code=?', [g_name, g_cost, g_code], (err, result)=>{
    if(err){
      console.log('수정 오류 :', err);
      res.status(500).json({error:'상품 수정 실패'});
      return;
    }
    res.json({success:true});
  })
})

//bookstore 수정하기
app.put('/bookstore/update/:code', (req, res)=>{
  const code = req.params.code; //url주소 뒤에 붙는 파라미터값으로 가져오기
  const {name, area1, area2, area3, book_cnt, owner_nm, tel_num} = req.body;
  //프론트엔드에서 넘겨받은 값

  //유효성검사
  if(!name||!area1||!area2||!area3||!book_cnt||!owner_nm||!tel_num){
    return res.status(400).json({error:'필수 항목이 누락되었습니다. 다시 확인 하세요.'});
  }

  //update 쿼리문으로 데이터 수정하기
  connection.query(`update book_store set name=?, area1=?, area2=?, area3=?, book_cnt=?, owner_nm=?, tel_num=? where code=?`, [name, area1, area2, area3, book_cnt, owner_nm, tel_num, code], (err, result)=>{
    if(err){
      console.log('수정 오류 : ', err);
      res.status(500).json({error:'상품 수정 실패'});
      return;
    }
    res.json({success:true});
  })
})

//fruits 수정하기
app.put(`/fruits/:num`, (req, res)=>{
  const num = req.params.num;
  const {name, price, color, country} = req.body; //프론트앤드에서 넘겨받는 값

  //유효성검사
  if(!name||!price||!color||!country){
    return res.status(400).json({error:'필수 항목이 누락되었습니다. 다시 확인하세요.'});
  }

  //유효성검사 완료시, update쿼리문을 통해 데이터 수정하기
  connection.query('update fruits set name=?, price=?, color=?, country=? where num=?', [name, price, color, country, num], (err, result)=>{
    if(err){
      console.log('수정 오류 : ', err);
      res.status(500).json({error:'상품 수정 실패'});
      return;
    }
    //성공시
    res.json({success:true});
  })
})

//noodle 수정하기
app.put(`/noodle/:num`, (req, res)=>{
  const num = req.params.num;
  const {name, company, kind, price, e_date} = req.body;

  if(!name||!company||!kind||!price||!e_date){
    return res.status(400).json({error:'필수 항목이 누락되었습니다. 다시 확인해주세요.'});
  }
  //유효성검사 완료시, update 쿼리문을 통해 데이터 수정
  connection.query('update noodle set name=?, company=?, kind=?, price=?, e_date=? where num=?', [name, company, kind, price, e_date, num], (err, result)=>{
    if(err){
      console.log('수정 오류 : ', err);
      res.status(500).json({error:'상품 수정 실패'});
      return;
    }
    res.json({success:true});
  })
})
