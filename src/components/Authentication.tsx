import {type JSX, useState} from "react";

export function Authentication({
                                   passwd,
                                   domain,
                                   setDomain,
                                   setPasswd,
                                   login
                               }: {
    passwd: string;
    domain: string;
    setPasswd: (newPasswd: string) => void;
    setDomain: (newDomain: string) => void;
    login: (passwd: string) => void;
}): JSX.Element {

    const checkLoginData = () => {
        if (passwd.length >= 4 && passwd.length <= 18) {
            login(passwd);
        }
    }

    return (
        <div className={"authentication__bg"}>
            <div className={"authentication__container"}>
                <div className={"authentication__content"}>
                    <label className="authentication__domain mc-text" htmlFor="authentication__domain">Domain</label>
                    <input type="text" className="mc-text" id="authentication__domain" placeholder="mc.example.com"
                           value={domain} onChange={(e) => setDomain(e.target.value)}/>
                    <label className="authentication__password mc-text"
                           htmlFor="authentication__password">Password</label>
                    <input type="password" className="mc-text" id="authentication__password"
                           value={passwd} onChange={(e) => setPasswd(e.target.value)}
                           maxLength={18}/>
                </div>
                <button className={"btn btn--var1 mc-text"} onClick={() => checkLoginData()}>Login
                </button>
            </div>
        </div>
    )
}